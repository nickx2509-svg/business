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

export const teamDummyData = [
  {
    id: "team_001",

    name: "Backend Engineering",

    description:
      "Responsible for APIs, infrastructure, databases and backend architecture.",

    department: "Engineering",

    manager: "Sarah Johnson",

    status: "ACTIVE",

    employees: 14,

    projects: 5,

    tasks: 182,

    completedTasks: 161,

    pendingTasks: 21,

    productivity: 91,

    quality: 95,

    workload: 72,

    utilization: 84,

    focusToday: "38h",

    createdAt: "2025-01-12",

    updatedAt: "2026-06-21",
  },

  {
    id: "team_002",

    name: "Frontend Team",

    description: "Builds dashboards, customer interfaces and internal tools.",

    department: "Engineering",

    manager: "David Chen",

    status: "ACTIVE",

    employees: 9,

    projects: 4,

    tasks: 142,

    completedTasks: 127,

    pendingTasks: 15,

    productivity: 89,

    quality: 92,

    workload: 64,

    utilization: 79,

    focusToday: "26h",

    createdAt: "2025-02-02",

    updatedAt: "2026-06-18",
  },

  {
    id: "team_003",

    name: "Product Design",

    description: "Creates product UX, design systems and user research.",

    department: "Design",

    manager: "Emma Wilson",

    status: "ACTIVE",

    employees: 7,

    projects: 3,

    tasks: 84,

    completedTasks: 78,

    pendingTasks: 6,

    productivity: 97,

    quality: 98,

    workload: 48,

    utilization: 71,

    focusToday: "18h",

    createdAt: "2025-03-08",

    updatedAt: "2026-06-30",
  },

  {
    id: "team_004",

    name: "Growth Marketing",

    description: "Handles campaigns, SEO, paid ads and content strategy.",

    department: "Marketing",

    manager: "Sophia Lee",

    status: "ACTIVE",

    employees: 8,

    projects: 6,

    tasks: 103,

    completedTasks: 82,

    pendingTasks: 21,

    productivity: 79,

    quality: 86,

    workload: 82,

    utilization: 90,

    focusToday: "22h",

    createdAt: "2025-04-11",

    updatedAt: "2026-06-28",
  },

  {
    id: "team_005",

    name: "DevOps",

    description:
      "Maintains CI/CD, cloud infrastructure and production systems.",

    department: "Engineering",

    manager: "Alex Carter",

    status: "ARCHIVED",

    employees: 5,

    projects: 2,

    tasks: 41,

    completedTasks: 41,

    pendingTasks: 0,

    productivity: 100,

    quality: 99,

    workload: 0,

    utilization: 0,

    focusToday: "0h",

    createdAt: "2024-10-08",

    updatedAt: "2026-03-01",
  },
];
