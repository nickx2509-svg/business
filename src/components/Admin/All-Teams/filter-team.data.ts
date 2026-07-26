export const TEAM_DEFAULTS = {
  department: "All Departments",
  manager: "All Managers",
  status: "All Status",
  project: "All Projects",
  sort: "Sort By",
};

export const teamStatusOptions = [{ label: "Active" }, { label: "Archived" }];

export const teamDepartmentOptions = [
  { label: "Engineering" },
  { label: "Product" },
  { label: "Design" },
  { label: "Marketing" },
  { label: "Sales" },
  { label: "Finance" },
  { label: "Human Resources" },
];

export const teamManagerOptions = [
  { label: "Sarah Johnson" },
  { label: "David Chen" },
  { label: "Emma Wilson" },
  { label: "Alex Carter" },
  { label: "Sophia Lee" },
];

export const teamProjectOptions = [
  { label: "AI Workforce OS" },
  { label: "Employee Mobile App" },
  { label: "Admin Dashboard" },
  { label: "Analytics Platform" },
  { label: "CRM Integration" },
  { label: "Customer Portal" },
];

export const teamSortOptions = [
  { label: "Newest" },
  { label: "Oldest" },
  { label: "A-Z" },
  { label: "Largest Team" },
  { label: "Smallest Team" },
  { label: "Highest Productivity" },
  { label: "Most Projects" },
  { label: "Recently Updated" },
];

export const TEAM_PILL_COLORS = {
  department: {
    bg: "rgba(109,178,248,0.12)",
    border: "rgba(109,178,248,0.22)",
    text: "#8ABEF5",
  },

  manager: {
    bg: "rgba(82,196,138,0.12)",
    border: "rgba(82,196,138,0.22)",
    text: "#73D29F",
  },

  status: {
    bg: "rgba(232,176,82,0.12)",
    border: "rgba(232,176,82,0.22)",
    text: "#E9C46A",
  },

  project: {
    bg: "rgba(94,181,255,0.12)",
    border: "rgba(94,181,255,0.22)",
    text: "#89CBFF",
  },

  sort: {
    bg: "rgba(168,139,250,0.12)",
    border: "rgba(168,139,250,0.22)",
    text: "#BDA5FF",
  },
};

export const TEAM_ROW_COLORS = {
  department: {
    bg: "rgba(109,178,248,0.10)",
    text: "#8ABEF5",
  },

  manager: {
    bg: "rgba(82,196,138,0.10)",
    text: "#73D29F",
  },

  status: {
    bg: "rgba(232,176,82,0.10)",
    text: "#E9C46A",
  },

  project: {
    bg: "rgba(94,181,255,0.10)",
    text: "#89CBFF",
  },

  sort: {
    bg: "rgba(168,139,250,0.10)",
    text: "#BDA5FF",
  },
};

/* ── types for AdminTeamList.tsx ── */
export interface TeamManager {
  name: string;
  role: string;
}

export interface TopPerformer {
  name: string;
  role: string;
  completedTasks: number;
  completionRate: number;
}

export interface MemberPreview {
  name: string;
  role: string;
  activity: string;
}

export interface TeamHealth {
  status: string;
  message: string;
}

export interface AdminTeam {
  id: string;
  name: string;
  description: string;
  status: string;
  department: string;
  manager: TeamManager;

  totalTasks: number;
  completedTasks: number;
  activeTasks: number;
  overdueTasks: number;
  pendingApprovals: number;
  pendingReviews: number;

  members: number;
  activeProjects: number;
  connectedProjects: string[];

  budget: string;
  currentSprint: string;
  createdAt: string;
  updatedAt?: string;

  focusToday: string;

  topPerformer: TopPerformer;
  membersPreview: MemberPreview[];
  teamHealth: TeamHealth;
}

export const teamDummyData: AdminTeam[] = [
  {
    id: "team_001",

    name: "Backend Engineering",

    description:
      "Responsible for APIs, infrastructure, databases and backend architecture.",

    status: "ACTIVE",

    department: "Engineering",

    manager: {
      name: "Sarah Johnson",
      role: "Engineering Manager",
    },

    // Metric Cards
    totalTasks: 182,
    completedTasks: 161,
    activeTasks: 17,
    overdueTasks: 4,
    pendingApprovals: 8,
    pendingReviews: 14,

    members: 14,

    activeProjects: 5,

    connectedProjects: [
      "Workforce OS",
      "Authentication Service",
      "Business Dashboard",
    ],

    budget: "$245,000",

    currentSprint: "Sprint 18",

    createdAt: "2025-01-12",
    updatedAt: "2026-07-02",

    focusToday: "38h",

    topPerformer: {
      name: "Meet Jain",
      role: "Backend Engineer",
      completedTasks: 26,
      completionRate: 97,
    },
    membersPreview: [
      {
        name: "Lucas Brown",
        role: "Marketing Specialist",
        activity: "Planning Q3 Growth Campaign",
      },
      {
        name: "Sophia Martin",
        role: "SEO Specialist",
        activity: "Optimizing Landing Pages",
      },
      {
        name: "Daniel Kim",
        role: "Content Strategist",
        activity: "Writing Product Launch Content",
      },
      {
        name: "Emma Davis",
        role: "Performance Marketer",
        activity: "Managing Google Ads Campaigns",
      },
      {
        name: "Noah Wilson",
        role: "Social Media Manager",
        activity: "Scheduling LinkedIn Posts",
      },
      {
        name: "Olivia Smith",
        role: "Email Marketing Specialist",
        activity: "Building Newsletter Campaign",
      },
    ],

    teamHealth: {
      status: "Healthy",
      message: "Delivery is on schedule with no critical blockers.",
    },
  },

  {
    id: "team_002",

    name: "Product Design",

    description:
      "Owns product experience, design systems, prototyping and user research.",

    status: "ON_HOLD",

    department: "Design",

    manager: {
      name: "Emma Wilson",
      role: "Design Manager",
    },

    totalTasks: 96,
    completedTasks: 58,
    activeTasks: 21,
    overdueTasks: 9,
    pendingApprovals: 4,
    pendingReviews: 6,

    members: 9,

    activeProjects: 3,

    connectedProjects: ["Workforce OS", "Employee Mobile App"],

    budget: "$132,000",

    currentSprint: "Sprint 11",

    createdAt: "2025-03-04",
    updatedAt: "2026-06-28",

    focusToday: "22h",

    topPerformer: {
      name: "Aria Kapoor",
      role: "Product Designer",
      completedTasks: 19,
      completionRate: 91,
    },

    membersPreview: [
      {
        name: "Grace Hall",
        role: "Product Designer",
        activity: "Redesigning onboarding flow",
      },
      {
        name: "Ryan Cooper",
        role: "UX Researcher",
        activity: "Running usability interviews",
      },
      {
        name: "Henry Adams",
        role: "Design Systems Lead",
        activity: "Updating component library tokens",
      },
      {
        name: "Aria Kapoor",
        role: "Product Designer",
        activity: "Prototyping dashboard v2",
      },
    ],

    teamHealth: {
      status: "At Risk",
      message: "Two workstreams are blocked on pending stakeholder review.",
    },
  },

  {
    id: "team_003",

    name: "Data & Analytics",

    description:
      "Builds data pipelines, dashboards, and analytics infrastructure for product decisions.",

    status: "ACTIVE",

    department: "Engineering",

    manager: {
      name: "David Chen",
      role: "Data Manager",
    },

    totalTasks: 74,
    completedTasks: 41,
    activeTasks: 20,
    overdueTasks: 13,
    pendingApprovals: 5,
    pendingReviews: 9,

    members: 7,

    activeProjects: 2,

    connectedProjects: ["Business Dashboard", "Analytics Platform"],

    budget: "$98,500",

    currentSprint: "Sprint 9",

    createdAt: "2025-05-19",
    updatedAt: "2026-07-05",

    focusToday: "16h",

    topPerformer: {
      name: "Elena Rossi",
      role: "Data Analyst",
      completedTasks: 15,
      completionRate: 88,
    },

    membersPreview: [
      {
        name: "Elena Rossi",
        role: "Data Analyst",
        activity: "Building revenue attribution model",
      },
      {
        name: "Omar Farouk",
        role: "Data Engineer",
        activity: "Migrating ETL jobs to Airflow",
      },
      {
        name: "Nina Petrov",
        role: "Analytics Engineer",
        activity: "Cleaning up warehouse schema",
      },
      {
        name: "Leo Tanaka",
        role: "BI Developer",
        activity: "Building exec-level KPI dashboard",
      },
    ],

    teamHealth: {
      status: "At Risk",
      message: "Pipeline delays are pushing back two dashboard deliverables.",
    },
  },
];
