import {
  BadgeCheck,
  Bell,
  Briefcase,
  Building2,
  CreditCard,
  Database,
  Lock,
  Palette,
  ShieldCheck,
  SlidersHorizontal,
  User,
  type LucideIcon,
} from "lucide-react";

export type Role = "ADMIN" | "MANAGER" | "EMPLOYEE";

export type Ctx = {
  slug: string;
  companyName: string;
  name: string;
  email: string;
  role: Role;
  jobTitle: string;
  plan: string;
  maxUsers: number;
  maxManagers: number;
  memberCount: number;
};

export type Notify = (message: string) => void;

export type SectionId =
  | "account"
  | "appearance"
  | "notifications"
  | "work"
  | "verification"
  | "security"
  | "workspace"
  | "permissions"
  | "rules"
  | "billing"
  | "data";

export type SectionDef = {
  id: SectionId;
  label: string;
  icon: LucideIcon;
  roles: Role[];
  keywords: string;
  group: 0 | 1 | 2;
};

const ALL: Role[] = ["ADMIN", "MANAGER", "EMPLOYEE"];
const STAFF: Role[] = ["ADMIN", "MANAGER"];
const ADMIN: Role[] = ["ADMIN"];

export const SECTIONS: SectionDef[] = [
  { id: "account", label: "Account", icon: User, roles: ALL, group: 0, keywords: "profile photo name email language timezone devices sessions log out" },
  { id: "appearance", label: "Appearance", icon: Palette, roles: ALL, group: 1, keywords: "theme dark light compact full width sidebar date time format" },
  { id: "notifications", label: "Notifications", icon: Bell, roles: ALL, group: 1, keywords: "alerts email in app quiet hours digest mentions" },
  { id: "work", label: "Work preferences", icon: Briefcase, roles: ALL, group: 1, keywords: "focus timer landing page tasks default proof reminder" },
  { id: "verification", label: "Verification", icon: BadgeCheck, roles: STAFF, group: 1, keywords: "review verify proof turnaround reminder digest note" },
  { id: "security", label: "Security", icon: Lock, roles: ALL, group: 1, keywords: "password two factor 2fa privacy messages data download" },
  { id: "workspace", label: "Workspace", icon: Building2, roles: ADMIN, group: 2, keywords: "company name address slug timezone work week language" },
  { id: "permissions", label: "Permissions", icon: ShieldCheck, roles: ADMIN, group: 2, keywords: "roles managers employees invite projects teams broadcast access" },
  { id: "rules", label: "Task rules", icon: SlidersHorizontal, roles: ADMIN, group: 2, keywords: "proof file size types auto close priority key prefix verification" },
  { id: "billing", label: "Plan & billing", icon: CreditCard, roles: ADMIN, group: 2, keywords: "plan seats upgrade invoices subscription free pro enterprise" },
  { id: "data", label: "Audit & data", icon: Database, roles: ADMIN, group: 2, keywords: "audit log export retention delete workspace transfer ownership danger" },
];

export const visibleSections = (role: Role) => SECTIONS.filter((s) => s.roles.includes(role));