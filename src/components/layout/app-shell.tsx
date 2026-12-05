"use client";

import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { navigation } from "@/lib/navigation";
import { useDemoData } from "@/context/demo-data-provider";
import { defaultWorkflowPreferences } from "@/lib/workflow-simulation";
import { Header } from "./header";
import { Sidebar } from "./sidebar";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { startRun } = useDemoData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const title = navigation.find(({ href }) => href === pathname)?.label ?? "LeadRadar AI";

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-lg bg-surface px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Header
        title={title}
        mobileOpen={mobileOpen}
        onToggleMenu={() => setMobileOpen(!mobileOpen)}
        onRunDemo={() => {
          startRun(defaultWorkflowPreferences);
          setMobileOpen(false);
        }}
      />
      <Sidebar
        pathname={pathname}
        mobileOpen={mobileOpen}
        onNavigate={() => setMobileOpen(false)}
      />
      <main
        id="main-content"
        tabIndex={-1}
        className="min-w-0 px-4 pt-7 pb-10 sm:px-6 sm:pt-9 lg:col-start-2 lg:px-8 xl:px-10"
      >
        <div className="mx-auto max-w-350">{children}</div>
      </main>
    </div>
  );
}
