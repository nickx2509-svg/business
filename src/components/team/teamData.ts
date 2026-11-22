export type Role = "ADMIN" | "MANAGER" | "EMPLOYEE";

export type Person = {
  id: string;
  name: string;
  email: string;
  role: Role;
  title: string;
  departmentId: string;
  online: boolean;
  lastActive: string;
  open: number;
  overdue: number;
  verified30: number;
  joined: string;
};

export type Department = { id: string; name: string; headId: string; description: string };

export type TeamProject = { name: string; done: number; total: number; due: string };

export type Team = {
  id: string;
  name: string;
  description: string;
  departmentId: string;
  leadId: string | null;
  memberIds: string[];
  projects: TeamProject[];
  onTime: number; // percent, 0 = no data
};

export type Invite = {
  id: string;
  email: string;
  role: Exclude<Role, "ADMIN">;
  teamId: string | null;
  invitedBy: string;
  sent: string;
  expires: string;
};

export const ROLE_LABEL: Record<Role, string> = {
  ADMIN: "Admin",
  MANAGER: "Manager",
  EMPLOYEE: "Employee",
};

/* Demo value. Later: Company.maxUsers from the database. */
export const SEATS_MAX = 10;

export const DEPARTMENTS: Department[] = [
  { id: "d-ops", name: "Operations", headId: "p1", description: "Keeps sites running day to day." },
  { id: "d-fin", name: "Finance", headId: "p6", description: "Invoices, payments and reconciliation." },
  { id: "d-cmp", name: "Compliance", headId: "p7", description: "Audits, safety checks and records." },
];

/* p1 is replaced by the signed-in user when the page loads. */
export const PEOPLE: Person[] = [
  { id: "p1", name: "ME", email: "you@company.com", role: "ADMIN", title: "Founder", departmentId: "d-ops", online: true, lastActive: "Active now", open: 4, overdue: 0, verified30: 6, joined: "Jan 2026" },
  { id: "p2", name: "Rahul Verma", email: "rahul@company.com", role: "MANAGER", title: "Facilities manager", departmentId: "d-ops", online: true, lastActive: "Active now", open: 8, overdue: 0, verified30: 14, joined: "Feb 2026" },
  { id: "p3", name: "Naman Jain", email: "naman@company.com", role: "EMPLOYEE", title: "Site technician", departmentId: "d-ops", online: true, lastActive: "Active now", open: 11, overdue: 1, verified30: 9, joined: "Mar 2026" },
  { id: "p4", name: "Priya Shah", email: "priya@company.com", role: "EMPLOYEE", title: "Accounts executive", departmentId: "d-fin", online: false, lastActive: "2h ago", open: 6, overdue: 0, verified30: 12, joined: "Mar 2026" },
  { id: "p5", name: "Aman Gupta", email: "aman@company.com", role: "EMPLOYEE", title: "Operations associate", departmentId: "d-ops", online: false, lastActive: "Yesterday", open: 3, overdue: 1, verified30: 5, joined: "Apr 2026" },
  { id: "p6", name: "Kavya Rao", email: "kavya@company.com", role: "MANAGER", title: "Finance manager", departmentId: "d-fin", online: true, lastActive: "Active now", open: 5, overdue: 0, verified30: 10, joined: "Feb 2026" },
  { id: "p7", name: "Sana Khan", email: "sana@company.com", role: "MANAGER", title: "Compliance lead", departmentId: "d-cmp", online: false, lastActive: "45m ago", open: 4, overdue: 0, verified30: 8, joined: "Mar 2026" },
];

export const TEAMS: Team[] = [
  {
    id: "t-fac",
    name: "Facilities crew",
    description: "On-site upkeep, inspections and repairs.",
    departmentId: "d-ops",
    leadId: "p2",
    memberIds: ["p1", "p2", "p3", "p5"],
    projects: [
      { name: "Facilities", done: 14, total: 20, due: "Due 30 Nov" },
      { name: "Site audit", done: 2, total: 9, due: "Due 20 Dec" },
    ],
    onTime: 88,
  },
  {
    id: "t-fro",
    name: "Front office",
    description: "Reception, visitors and mail.",
    departmentId: "d-ops",
    leadId: null,
    memberIds: [],
    projects: [],
    onTime: 0,
  },
  {
    id: "t-fin",
    name: "Finance ops",
    description: "Invoices, reconciliation and month-end close.",
    departmentId: "d-fin",
    leadId: "p6",
    memberIds: ["p4", "p6"],
    projects: [{ name: "Finance ops", done: 6, total: 15, due: "Due 12 Dec" }],
    onTime: 84,
  },
  {
    id: "t-vnd",
    name: "Vendor desk",
    description: "Vendor onboarding and contract renewals.",
    departmentId: "d-fin",
    leadId: "p6",
    memberIds: ["p4", "p5", "p6"],
    projects: [{ name: "Vendor renewals", done: 3, total: 8, due: "Due 5 Dec" }],
    onTime: 91,
  },
  {
    id: "t-aud",
    name: "Audit and safety",
    description: "Safety checks, audit photos and records.",
    departmentId: "d-cmp",
    leadId: "p7",
    memberIds: ["p7", "p3", "p2"],
    projects: [
      { name: "Site audit", done: 2, total: 9, due: "Due 20 Dec" },
      { name: "Safety register", done: 10, total: 12, due: "Due 28 Nov" },
    ],
    onTime: 95,
  },
];

export const INVITES: Invite[] = [
  { id: "i1", email: "maya@company.com", role: "EMPLOYEE", teamId: "t-fro", invitedBy: "ME", sent: "2 days ago", expires: "in 5 days" },
  { id: "i2", email: "dev@company.com", role: "MANAGER", teamId: null, invitedBy: "ME", sent: "5 days ago", expires: "in 2 days" },
];