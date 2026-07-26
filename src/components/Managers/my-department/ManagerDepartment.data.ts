// managerDepartment.dummy.ts

export interface ManagerDepartment {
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

  myRole: string;

  // Organization
  totalEmployees: number;
  totalManagers: number;
  totalTeams: number;
  totalProjects: number;

  // Work Metrics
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
  departmentHealth: number;

  // Financial (controlled by visibility settings)
  budget: {
    total: string;
    spent: string;
    remaining: string;
    visible: boolean;
  };

  // My Responsibility
  myTeams: {
    id: string;
    name: string;
    members: number;
    activeProjects: number;
    activeTasks: number;
    productivity: number;
  }[];

  // Managers
  managers: {
    id: string;
    name: string;
    avatar: string;
    designation: string;
    teams: number;
    employees: number;
  }[];

  // Projects
  projects: {
    id: string;
    name: string;
    progress: number;
    status: "Planning" | "Active" | "Completed";
    manager: string;
    members: number;
  }[];

  // Department Goals
  goals: {
    title: string;
    progress: number;
  }[];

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

export const managerDepartment: ManagerDepartment = {
  id: "DEPT-001",

  name: "Engineering",

  description:
    "Responsible for designing, building and maintaining all software products.",

  icon: "💻",

  color: "#6B8AF7",

  status: "ACTIVE",

  departmentHead: {
    id: "USR-001",
    name: "Rahul Shah",
    avatar: "/avatars/rahul.png",
    email: "rahul@argus.ai",
    designation: "Head of Engineering",
  },

  myRole: "Engineering Manager",

  totalEmployees: 62,

  totalManagers: 4,

  totalTeams: 5,

  totalProjects: 8,

  totalTasks: 286,

  queuedTasks: 18,

  committedTasks: 39,

  inFocusTasks: 27,

  pausedTasks: 9,

  proofSubmittedTasks: 21,

  blockedTasks: 4,

  rejectedTasks: 3,

  verifiedTasks: 139,

  closedTasks: 26,

  productivity: 91,

  qualityScore: 4.8,

  completionRate: 94,

  onTimeRate: 89,

  departmentHealth: 95,

  budget: {
    total: "£1.8M",
    spent: "£1.21M",
    remaining: "£590K",
    visible: true,
  },

  myTeams: [
    {
      id: "TEAM-001",
      name: "Backend Engineering",
      members: 14,
      activeProjects: 3,
      activeTasks: 52,
      productivity: 94,
    },
    {
      id: "TEAM-002",
      name: "Frontend Engineering",
      members: 12,
      activeProjects: 2,
      activeTasks: 41,
      productivity: 90,
    },
  ],

  managers: [
    {
      id: "USR-001",
      name: "Rahul Shah",
      avatar: "/avatars/rahul.png",
      designation: "Engineering Manager",
      teams: 2,
      employees: 26,
    },
    {
      id: "USR-002",
      name: "Priya Patel",
      avatar: "/avatars/priya.png",
      designation: "Engineering Manager",
      teams: 1,
      employees: 14,
    },
    {
      id: "USR-003",
      name: "Emily Brown",
      avatar: "/avatars/emily.png",
      designation: "Engineering Manager",
      teams: 1,
      employees: 12,
    },
    {
      id: "USR-004",
      name: "David Wilson",
      avatar: "/avatars/david.png",
      designation: "Engineering Manager",
      teams: 1,
      employees: 10,
    },
  ],

  projects: [
    {
      id: "PROJ-001",
      name: "Argus Workforce OS",
      progress: 86,
      status: "Active",
      manager: "Rahul Shah",
      members: 18,
    },
    {
      id: "PROJ-002",
      name: "Admin Console",
      progress: 68,
      status: "Active",
      manager: "Emily Brown",
      members: 10,
    },
    {
      id: "PROJ-003",
      name: "HR Core",
      progress: 42,
      status: "Active",
      manager: "Priya Patel",
      members: 12,
    },
    {
      id: "PROJ-004",
      name: "Billing Platform",
      progress: 100,
      status: "Completed",
      manager: "David Wilson",
      members: 8,
    },
  ],

  goals: [
    {
      title: "Complete Argus Workforce OS MVP",
      progress: 86,
    },
    {
      title: "Reduce average task completion time",
      progress: 72,
    },
    {
      title: "Achieve 95% on-time delivery",
      progress: 91,
    },
  ],

  announcements: [
    {
      id: "ANN-001",
      title: "Engineering Town Hall this Friday at 4 PM",
      date: "Today",
    },
    {
      id: "ANN-002",
      title: "Sprint Planning starts Monday",
      date: "Tomorrow",
    },
    {
      id: "ANN-003",
      title: "New coding standards published",
      date: "3 days ago",
    },
  ],

  recentActivity: [
    {
      id: "ACT-001",
      text: "Backend Engineering completed 14 tasks today.",
      time: "15 min ago",
    },
    {
      id: "ACT-002",
      text: "Rahul Shah approved 8 submitted tasks.",
      time: "1 hour ago",
    },
    {
      id: "ACT-003",
      text: "Authentication Middleware reached 95% completion.",
      time: "Today",
    },
    {
      id: "ACT-004",
      text: "New Backend Engineer joined the department.",
      time: "Yesterday",
    },
  ],

  createdAt: "2025-08-15",
};
