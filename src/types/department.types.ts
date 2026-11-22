export interface DepartmentTeamSummary {
  id: string;
  name: string;
  managerId: string | null;
  managerName: string | null;
  members: number;
  activeProjects: number;
}

export interface DepartmentManagerSummary {
  id: string;
  name: string;
  email: string;
  image?: string;
  teams: number;
  employees: number;
}

export interface DepartmentProjectSummary {
  id: string;
  name: string;
  status: string; // DRAFT | ACTIVE | PAUSED | COMPLETED | ARCHIVED
  progress: number;
  budget: number;
  members: number;
  ownerName: string | null;
}

export interface DepartmentTaskStats {
  total: number;
  queued: number;
  committed: number;
  inFocus: number;
  paused: number;
  proofSubmitted: number;
  verified: number;
  rejected: number;
  blocked: number;
  closed: number;
  completionRate: number;
}

export interface DepartmentActivityItem {
  id: string;
  message: string;
  type: string;
  createdAt: string;
}

// Used for BOTH the list/card view and the single detail page —
// one shape, so the card and the detail page never drift apart.
export interface DepartmentDetail {
  id: string;
  name: string;
  description: string;
  color: string;
  status: "ACTIVE" | "ARCHIVED";
  budget: number | null;
  head: { id: string; name: string; email: string; image?: string } | null;
  totalEmployees: number;
  totalManagers: number;
  totalTeams: number;
  totalProjects: number;
  taskStats: DepartmentTaskStats;
  teams: DepartmentTeamSummary[];
  managers: DepartmentManagerSummary[];
  projects: DepartmentProjectSummary[];
  recentActivity: DepartmentActivityItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateDepartmentInput {
  name: string;
  description?: string;
  headId?: string;
  budget?: number;
  color?: string;
}

export interface UpdateDepartmentInput {
  name?: string;
  description?: string;
  headId?: string | null;
  budget?: number;
  color?: string;
  status?: "ACTIVE" | "ARCHIVED";
}
// Manager view = DepartmentDetail + which teams THEY manage
export interface ManagerDepartmentDetail extends DepartmentDetail {
  myRole: "MANAGER";
  myTeams: DepartmentTeamSummary[];
}