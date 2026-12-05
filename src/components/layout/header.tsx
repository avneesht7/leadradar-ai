import { Menu, Play, X } from "lucide-react";
import Link from "next/link";
import { NotificationCenter } from "./notification-center";

type HeaderProps = {
  title: string;
  mobileOpen: boolean;
  onToggleMenu: () => void;
  onRunDemo: () => void;
};

const iconButton =
  "grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg border border-line text-muted transition-colors hover:bg-canvas hover:text-ink motion-reduce:transition-none";

export function Header({ title, mobileOpen, onToggleMenu, onRunDemo }: HeaderProps) {
  const MenuIcon = mobileOpen ? X : Menu;

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-2 border-b border-line bg-surface px-4 sm:px-6 lg:col-start-2 lg:row-start-1 lg:px-8 xl:px-10">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileOpen}
          aria-controls="app-sidebar"
          onClick={onToggleMenu}
          className={`${iconButton} lg:hidden`}
        >
          <MenuIcon size={19} aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <p className="text-sm leading-tight font-semibold">{title}</p>
          <p className="mt-0.5 text-xs font-medium text-emerald-800 sm:hidden">Demo Mode</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <span className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-800 sm:inline-flex">
          <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
          Demo Mode
        </span>
        <NotificationCenter triggerClassName={iconButton} />
        <Link
          href="/workflow"
          onNavigate={onRunDemo}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 motion-reduce:transition-none sm:px-3.5"
        >
          <Play size={16} aria-hidden="true" className="hidden sm:block" />
          Run Demo
        </Link>
      </div>
    </header>
  );
}
