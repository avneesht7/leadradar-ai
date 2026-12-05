"use client";

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { initialCompanies } from "@/data/fictional-companies";
import { serverDemoSnapshot, type DemoSnapshot } from "@/lib/demo-storage";
import { createDemoStore } from "@/lib/demo-store";
import { applyManualEdits, manualEditsStorageKey } from "@/lib/manual-edits-storage";
import type { Company } from "@/types/company";

type DemoActions = Pick<ReturnType<typeof createDemoStore>, "updateCompany" | "resetManualEdits" | "resetDemo" | "startRun" | "setPreferences" | "markNotificationsRead">;
type DemoDataContextValue = Pick<DemoSnapshot, "executions" | "notifications" | "preferences" | "storageStatus"> &
  DemoActions & { companies: readonly Company[]; manualEditsStatus: DemoSnapshot["storageStatus"] };

const DemoDataContext = createContext<DemoDataContextValue | null>(null);
const readServerSnapshot = () => serverDemoSnapshot;

export function DemoDataProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createDemoStore);
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, readServerSnapshot);
  const companies = useMemo(() => {
    const discovered = state.discoveries.length ? [...initialCompanies, ...state.discoveries] : initialCompanies;
    return applyManualEdits(discovered, state.overrides);
  }, [state.discoveries, state.overrides]);

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key === null || event.key === manualEditsStorageKey) store.refresh();
    }
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("storage", handleStorage);
      store.dispose();
    };
  }, [store]);

  return (
    <DemoDataContext.Provider value={{
      companies,
      executions: state.executions,
      notifications: state.notifications,
      preferences: state.preferences,
      storageStatus: state.storageStatus,
      manualEditsStatus: state.storageStatus,
      updateCompany: store.updateCompany,
      resetManualEdits: store.resetManualEdits,
      resetDemo: store.resetDemo,
      startRun: store.startRun,
      setPreferences: store.setPreferences,
      markNotificationsRead: store.markNotificationsRead,
    }}>
      {children}
    </DemoDataContext.Provider>
  );
}

export function useDemoData() {
  const context = useContext(DemoDataContext);
  if (!context) throw new Error("useDemoData must be used inside DemoDataProvider.");
  return context;
}
