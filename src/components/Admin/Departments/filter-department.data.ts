export const DEPARTMENT_DEFAULTS = {
  status: "All Status",
  head: "All Heads",
  sort: "Sort By",
};

export const departmentStatusOptions = [
  { label: "Active" },
  { label: "Archived" },
];

export const departmentHeadOptions = [
  { label: "Sarah Johnson" },
  { label: "David Chen" },
  { label: "Emma Wilson" },
  { label: "Alex Carter" },
  { label: "Sophia Lee" },
];

export const departmentSortOptions = [
  { label: "Newest" },
  { label: "Oldest" },
  { label: "A-Z" },
  { label: "Most Employees" },
  { label: "Most Teams" },
  { label: "Most Projects" },
  { label: "Recently Updated" },
];

export const DEPARTMENT_PILL_COLORS = {
  status: {
    bg: "rgba(109,178,248,0.12)",
    border: "rgba(109,178,248,0.22)",
    text: "#8ABEF5",
  },

  head: {
    bg: "rgba(82,196,138,0.12)",
    border: "rgba(82,196,138,0.22)",
    text: "#73D29F",
  },

  sort: {
    bg: "rgba(168,139,250,0.12)",
    border: "rgba(168,139,250,0.22)",
    text: "#BDA5FF",
  },
};

export const DEPARTMENT_ROW_COLORS = {
  status: {
    bg: "rgba(109,178,248,0.10)",
    text: "#8ABEF5",
  },

  head: {
    bg: "rgba(82,196,138,0.10)",
    text: "#73D29F",
  },

  sort: {
    bg: "rgba(168,139,250,0.10)",
    text: "#BDA5FF",
  },
};

// adminDepartment.dummy.ts

export interface AdminDepartment {
  id: string;

  // Basic
  name: string;
  description: string;
  icon: string;
  color: string;

  status: "ACTIVE" | "INACTIVE";

  // Leadership
  departmentHead: {
    id: string;
    name: string;
    avatar: string;
    email: string;
    designation: string;
  };

  // Organization
  totalEmployees: number;
  totalManagers: number;
  totalTeams: number;
  totalProjects: number;

  // Hiring
  openPositions: number;
  newEmployeesThisMonth: number;
  resignedEmployeesThisMonth: number;

  // Work Overview
  totalTasks: number;
  queuedTasks: number;
  committedTasks: number;
  inFocusTasks: number;
  pausedTasks: number;
  proofSubmittedTasks: number;
  blockedTasks: number;
  rejectedTasks: number;
  verifiedTasks: number;
  closedTasks: number;

  // Performance
  productivity: number;
  qualityScore: number;
  completionRate: number;
  onTimeRate: number;
  utilization: number;
  departmentHealth: number;

  // Financial
  budget: {
    total: string;
    spent: string;
    remaining: string;
    nextQuarter: string;
  };

  // Department Goals
  goals: {
    id: string;
    title: string;
    progress: number;
  }[];

  // Teams
  teams: {
    id: string;
    name: string;
    manager: string;
    members: number;
    activeProjects: number;
    productivity: number;
    health: number;
  }[];

  // Managers
  managers: {
    id: string;
    name: string;
    designation: string;
    avatar: string;
    employees: number;
    teams: number;
    productivity: number;
    quality: number;
  }[];

  // Projects
  projects: {
    id: string;
    name: string;
    manager: string;
    status: "Planning" | "Active" | "Completed";
    progress: number;
    members: number;
    budget: string;
  }[];

  // Technology Stack
  technologies: string[];

  // Risks
  risks: string[];

  // AI Insights
  aiInsights: string[];

  // Announcements
  announcements: {
    id: string;
    title: string;
    date: string;
  }[];

  // Recent Activity
  recentActivity: {
    id: string;
    text: string;
    time: string;
  }[];

  createdAt: string;
}
