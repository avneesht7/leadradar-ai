import { initialCompanies } from "../data/fictional-companies";
import { stageIds, type WorkflowExecution, type WorkflowPreferences } from "../types/workflow";
import type { CompanyEditDraft } from "./company-prospect";
import { emptyDemoState, isScheduleTime, readDemoStorage, serverDemoSnapshot, writeDemoStorage, type DemoSnapshot, type DemoState, type DemoStorage } from "./demo-storage";
import { manualEditsStorageKey } from "./manual-edits-storage";
import {
  createExecution, createSimulationInput, createWorkflowNotification, finishExecution,
  interruptExecution, isActiveExecution, simulateStage, stages,
} from "./workflow-simulation";

const runLock = "leadradar-ai:workflow-execution";
type Timer = ReturnType<typeof setTimeout>;

function runId() {
  const token = globalThis.crypto?.randomUUID?.().replaceAll("-", "").slice(0, 12) ??
    Math.random().toString(36).slice(2, 14);
  return `run-${Date.now().toString(36)}-${token}`;
}

export function createDemoStore(
  getStorage: () => DemoStorage = () => window.localStorage,
  options: {
    now?: () => string;
    id?: () => string;
    schedule?: (callback: () => void, delay: number) => Timer;
    cancel?: (timer: Timer) => void;
    getLocks?: () => LockManager | undefined;
  } = {},
) {
  const now = options.now ?? (() => new Date().toISOString());
  const makeId = options.id ?? runId;
  const schedule = options.schedule ?? setTimeout;
  const cancel = options.cancel ?? clearTimeout;
  const getLocks = options.getLocks ?? (() => typeof navigator === "undefined" ? undefined : navigator.locks);
  let snapshot = serverDemoSnapshot;
  const listeners = new Set<() => void>();
  let timer: Timer | undefined;
  let runtime: { id: string; release: () => void } | undefined;
  let requestingRun = false;
  let recovering = false;
  let generation = 0;

  function publish(next: DemoSnapshot) {
    snapshot = next;
    listeners.forEach((notify) => notify());
  }

  function initialize() {
    if (snapshot.storageStatus !== "loading") return;
    try { publish({ ...readDemoStorage(getStorage()), storageStatus: "ready" }); }
    catch { publish({ ...emptyDemoState, storageStatus: "unavailable" }); }
  }

  function commit(update: (current: DemoState) => DemoState, remove = false): boolean {
    initialize();
    let next: DemoState = snapshot;
    try {
      const storage = getStorage();
      const current = snapshot.storageStatus === "ready" ? readDemoStorage(storage) : snapshot;
      next = update(current);
      if (next === current && snapshot.storageStatus === "unavailable") return false;
      if (next !== current) {
        if (remove) storage.removeItem(manualEditsStorageKey);
        else writeDemoStorage(storage, next);
      }
      publish({ ...next, storageStatus: "ready" });
      return true;
    } catch {
      // Keep the current tab usable when storage is denied or full.
      if (next === snapshot) next = update(snapshot);
      publish({ ...next, storageStatus: "unavailable" });
      return false;
    }
  }

  function sync() {
    if (snapshot.storageStatus !== "ready") return;
    try { publish({ ...readDemoStorage(getStorage()), storageStatus: "ready" }); }
    catch { publish({ ...snapshot, storageStatus: "unavailable" }); }
  }

  function currentRun(state: DemoState = snapshot) {
    return state.executions.find((execution) => isActiveExecution(execution));
  }

  function replaceExecution(state: DemoState, execution: WorkflowExecution): DemoState {
    return { ...state, executions: state.executions.map((item) => item.id === execution.id ? execution : item) };
  }

  function writeTerminal(state: DemoState, execution: WorkflowExecution, additions: DemoState["discoveries"] = []): DemoState {
    return {
      ...replaceExecution(state, execution),
      discoveries: additions.length ? [...state.discoveries, ...additions] : state.discoveries,
      notifications: state.notifications.some(({ executionId }) => executionId === execution.id)
        ? state.notifications
        : [createWorkflowNotification(execution), ...state.notifications],
    };
  }

  function recoverInterrupted() {
    if (runtime || !currentRun() || recovering) return;
    const token = generation;
    function recover() {
      if (token !== generation || runtime) return;
      commit((state) => {
        const execution = currentRun(state);
        return execution ? writeTerminal(state, interruptExecution(execution)) : state;
      });
    }

    const locks = getLocks();
    if (!locks) { recover(); return; }
    recovering = true;
    // A second tab waits for the owning tab's lock. It only interrupts a run
    // if the lock was released while the persisted record still says active.
    void locks.request(runLock, recover).catch(recover).finally(() => {
      recovering = false;
      if (token !== generation && listeners.size) recoverInterrupted();
    });
  }

  function endRuntime(id: string) {
    if (runtime?.id !== id) return;
    runtime.release();
    runtime = undefined;
    timer = undefined;
  }

  function play(preferences: WorkflowPreferences): Promise<void> {
    const id = makeId();
    const createdAt = now();
    return new Promise((release) => {
      runtime = { id, release };
      const execution = createExecution(id, preferences, createdAt);

      commit((state) => {
        const previous = currentRun(state);
        const clean = previous ? writeTerminal(state, interruptExecution(previous)) : state;
        return { ...clean, executions: [execution, ...clean.executions] };
      });

      function startStage(index: number, input?: ReturnType<typeof createSimulationInput>) {
        if (runtime?.id !== id) return;
        const stage = stageIds[index];
        const startedAt = now();
        commit((state) => {
          const active = currentRun(state);
          if (active?.id !== id) return state;
          return replaceExecution(state, {
            ...active, status: "running", startedAt: active.startedAt ?? startedAt,
            stageLogs: active.stageLogs.map((log) => log.stage === stage
              ? { ...log, status: "running", message: stages[stage].action, startedAt }
              : log),
          });
        });

        const active = currentRun();
        if (active?.id !== id) { endRuntime(id); return; }
        const articles = input ?? createSimulationInput(active, [...initialCompanies, ...snapshot.discoveries]);
        timer = schedule(() => {
          if (runtime?.id !== id) return;
          const finishedAt = now();
          commit((state) => {
            const current = currentRun(state);
            if (current?.id !== id) return state;
            if (current.scenario === "failure" && stage === "fetch") {
              const reason = "Simulated HTTP 429: the funding news feed was rate-limited. You can retry the demo.";
              const failed = finishExecution(current, "failed", finishedAt, reason);
              return writeTerminal(state, {
                ...failed, stageLogs: current.stageLogs.map((log) => log.stage === stage
                  ? { ...log, status: "failed", finishedAt, message: reason }
                  : log),
              });
            }
            const result = simulateStage(stage, articles, [...initialCompanies, ...state.discoveries], current.metrics);
            const updated: WorkflowExecution = {
              ...current, metrics: { ...current.metrics, ...result.metrics },
              stageLogs: current.stageLogs.map((log) => log.stage === stage
                ? { ...log, status: "completed", finishedAt, message: result.message, counts: result.counts }
                : log),
            };
            if (stage !== "report") return replaceExecution(state, updated);
            const additions = result.additions ?? [];
            const reason = additions.length ? undefined : "No new qualified leads were saved. Qualified candidates were duplicates; the other candidates did not meet the demo rule.";
            return writeTerminal(state, {
              ...finishExecution(updated, "completed", finishedAt, reason),
              discoveredCompanyIds: additions.map(({ id }) => id),
            }, additions);
          });

          if (currentRun()?.id === id && index + 1 < stageIds.length) startStage(index + 1, articles);
          else endRuntime(id);
        }, stages[stage].delay);
      }

      timer = schedule(() => startStage(0), 180);
    });
  }

  function startRun(preferences: WorkflowPreferences) {
    initialize();
    if (requestingRun || runtime || currentRun()) return;
    const locks = getLocks();
    if (!locks) { void play(preferences); return; }

    requestingRun = true;
    const token = generation;
    void locks.request(runLock, { ifAvailable: true }, (lock) => {
      requestingRun = false;
      if (token !== generation) return;
      if (!lock) { sync(); return; }
      return play(preferences);
    }).catch(() => {
      requestingRun = false;
      if (token === generation && !currentRun() && !runtime) void play(preferences);
    });
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(notify: () => void) {
      listeners.add(notify);
      initialize();
      recoverInterrupted();
      return () => { listeners.delete(notify); };
    },
    refresh() {
      sync();
      // Without a lock, a storage event may describe a live run in another tab.
      if (getLocks()) recoverInterrupted();
    },
    dispose() {
      generation += 1;
      if (timer !== undefined) cancel(timer);
      timer = undefined;
      runtime?.release();
      runtime = undefined;
      requestingRun = false;
    },
    startRun,
    setPreferences(preferences: WorkflowPreferences) {
      if (!isScheduleTime(preferences.scheduledTime)) return;
      commit((state) => {
        const current = state.preferences;
        if (currentRun(state) || (
          current.mode === preferences.mode && current.scenario === preferences.scenario && current.scheduledTime === preferences.scheduledTime
        )) return state;
        return { ...state, preferences };
      });
    },
    updateCompany(id: string, draft: CompanyEditDraft): "saved" | "session" | "missing" {
      let found = false;
      const saved = commit((state) => {
        const original = initialCompanies.find((company) => company.id === id) ?? state.discoveries.find((company) => company.id === id);
        if (!original) return state;
        found = true;
        return {
          ...state,
          overrides: new Map(state.overrides).set(id, {
            description: draft.description === original.description ? undefined : draft.description,
            prospect: { ...draft.prospect, lastManuallyUpdatedAt: now() },
          }),
        };
      });
      return found ? (saved ? "saved" : "session") : "missing";
    },
    markNotificationsRead(id?: string) {
      return commit((state) => {
        if (!state.notifications.some((item) => !item.readAt && (id === undefined || item.id === id))) return state;
        const readAt = now();
        const notifications = state.notifications.map((item) =>
          !item.readAt && (id === undefined || item.id === id) ? { ...item, readAt } : item,
        );
        return { ...state, notifications };
      });
    },
    resetManualEdits: () => commit((state) => ({ ...state, overrides: new Map() })),
    resetDemo(): "saved" | "session" | "busy" {
      if (runtime || requestingRun) return "busy";
      let busy = false;
      const saved = commit((state) => {
        busy = Boolean(currentRun(state));
        return busy ? state : emptyDemoState;
      }, true);
      return busy ? "busy" : saved ? "saved" : "session";
    },
  };
}
