import {
  Activity,
  Database,
  Info,
  LayoutDashboard,
  Workflow,
} from "lucide-react";

export const navigation = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/companies", label: "Company Database", icon: Database },
  { href: "/workflow", label: "Workflow Execution", icon: Workflow },
  { href: "/activity", label: "Activity Logs", icon: Activity },
  { href: "/about", label: "About Project", icon: Info },
] as const;
