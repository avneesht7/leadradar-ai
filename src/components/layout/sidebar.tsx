import { FlaskConical, Radar } from "lucide-react";
import Link from "next/link";
import { navigation } from "@/lib/navigation";

type SidebarProps = {
  pathname: string;
  mobileOpen: boolean;
  onNavigate: () => void;
};

export function Sidebar({ pathname, mobileOpen, onNavigate }: SidebarProps) {
  return (
    <aside
      id="app-sidebar"
      className={`${mobileOpen ? "flex" : "hidden"} flex-col bg-sidebar px-4 py-5 text-white lg:sticky lg:top-0 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:flex lg:h-dvh lg:self-start lg:overflow-y-auto lg:py-6`}
    >
      <div className="flex items-center gap-3 px-2">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary">
          <Radar size={23} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <div>
          <p className="text-base leading-tight font-semibold">LeadRadar AI</p>
          <p className="mt-1 text-xs text-slate-400">Discover. Verify. Qualify.</p>
        </div>
      </div>

      <nav aria-label="Main navigation" className="mt-6 border-t border-slate-700/70 pt-4 lg:mt-7">
        <ul className="space-y-1">
          {navigation.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;

            return (
              <li key={href}>
                <Link
                  href={href}
                  onNavigate={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-lg border-l-2 px-3 text-sm font-medium transition-colors focus-visible:outline-indigo-300 motion-reduce:transition-none ${
                    active
                      ? "border-indigo-400 bg-indigo-500/20 text-indigo-100"
                      : "border-transparent text-slate-300 hover:bg-white/8 hover:text-white"
                  }`}
                >
                  <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto px-1 pt-6">
        <div className="rounded-xl border border-slate-700 bg-white/5 p-3">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-100">
            <FlaskConical size={16} className="text-indigo-300" aria-hidden="true" />
            Demo Environment
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs text-slate-400">
            <span>Fictional Data Only</span>
            <span>Version 1.0</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
