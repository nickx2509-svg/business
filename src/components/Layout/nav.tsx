import {
  BarChart3,
  Building2,
  CheckSquare,
  Contact,
  FolderKanban,
  Home,
  MessageSquare,
  UserPlus,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";

export type Role = "ADMIN" | "MANAGER" | "EMPLOYEE" | null;

export type NavItem = {
  label: string;
  path: string; // without the workspace: "" or "/tasks"
  icon: LucideIcon;
  roles?: Exclude<Role, null>[]; // hides the link only; the server still enforces access
  badge?: number;
};

export type NavGroup = {
  id: string;
  label?: string; // no label = always visible, not collapsible
  items: NavItem[];
};

export const NAV_GROUPS: NavGroup[] = [
  {
    id: "top",
    items: [{ label: "Home", path: "", icon: Home }],
  },
  {
    id: "work",
    label: "Work",
    items: [
      { label: "Tasks", path: "/tasks", icon: CheckSquare },
      { label: "Projects", path: "/projects", icon: FolderKanban },
    ],
  },
  {
    id: "communicate",
    label: "Communicate",
    items: [
      { label: "Messenger", path: "/messenger", icon: MessageSquare },
      { label: "Meetings", path: "/meetings", icon: Video },
    ],
  },
  {
    id: "organization",
    label: "Organization",
    items: [
      { label: "Team", path: "/team", icon: Users },
      { label: "People", path: "/people", icon: Contact },
      { label: "Departments", path: "/departments", icon: Building2 },
    ],
  },
  {
    id: "insights",
    label: "Insights",
    items: [{ label: "Reports", path: "/reports", icon: BarChart3 }],
  },
  {
    id: "workspace",
    label: "Workspace",
    items: [
      { label: "Invite people", path: "/people?invite=1", icon: UserPlus, roles: ["ADMIN", "MANAGER"] },
    ],
  },
];

/* Kept so older imports still work */
export const NAV: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);
export const ACTIONS: NavItem[] = [];

export function isActivePath(pathname: string, slug: string, path: string) {
  const clean = path.split("?")[0];
  const full = `/${slug}${clean}`;
  if (clean === "") return pathname === full;
  return pathname === full || pathname.startsWith(full + "/");
}