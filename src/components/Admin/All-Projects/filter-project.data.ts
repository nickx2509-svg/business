export const PROJECT_DEFAULTS = {
  status: "All Status",
  department: "All Departments",
  team: "All Teams",
  manager: "All Managers",
  priority: "All Priority",
  sort: "Sort By",
};

export const projectStatusOptions = [
  { label: "Active" },
  { label: "Completed" },
  { label: "On Hold" },
  { label: "Archived" },
];

export const projectDepartmentOptions = [
  { label: "Engineering" },
  { label: "Product" },
  { label: "Design" },
  { label: "Marketing" },
  { label: "Sales" },
  { label: "Finance" },
  { label: "Human Resources" },
];

export const projectTeamOptions = [
  { label: "Backend Engineering" },
  { label: "Frontend Team" },
  { label: "Product Design" },
  { label: "Growth Marketing" },
  { label: "DevOps" },
];

export const projectManagerOptions = [
  { label: "Sarah Johnson" },
  { label: "David Chen" },
  { label: "Emma Wilson" },
  { label: "Alex Carter" },
  { label: "Sophia Lee" },
];

export const projectPriorityOptions = [
  { label: "Critical" },
  { label: "High" },
  { label: "Medium" },
  { label: "Low" },
];

export const projectSortOptions = [
  { label: "Newest" },
  { label: "Oldest" },
  { label: "A-Z" },
  { label: "Due Date" },
  { label: "Recently Updated" },
];

export const PROJECT_PILL_COLORS = {
  status: {
    bg: "rgba(232,176,82,0.12)",
    border: "rgba(232,176,82,0.22)",
    text: "#E9C46A",
  },

  department: {
    bg: "rgba(147,183,227,0.12)",
    border: "rgba(147,183,227,0.22)",
    text: "#93B7E3",
  },

  team: {
    bg: "rgba(168,139,250,0.12)",
    border: "rgba(168,139,250,0.22)",
    text: "#BDA5FF",
  },

  manager: {
    bg: "rgba(82,196,138,0.12)",
    border: "rgba(82,196,138,0.22)",
    text: "#73D29F",
  },

  priority: {
    bg: "rgba(232,96,96,0.12)",
    border: "rgba(232,96,96,0.22)",
    text: "#F08D8D",
  },

  sort: {
    bg: "rgba(255,255,255,0.03)",
    border: "rgba(255,255,255,0.07)",
    text: "#52504C",
  },
};

export const PROJECT_ROW_COLORS = {
  status: {
    bg: "rgba(232,176,82,0.10)",
    text: "#E9C46A",
  },

  department: {
    bg: "rgba(147,183,227,0.10)",
    text: "#93B7E3",
  },

  team: {
    bg: "rgba(168,139,250,0.10)",
    text: "#BDA5FF",
  },

  manager: {
    bg: "rgba(82,196,138,0.10)",
    text: "#73D29F",
  },

  priority: {
    bg: "rgba(232,96,96,0.10)",
    text: "#F08D8D",
  },

  sort: {
    bg: "rgba(255,255,255,0.03)",
    text: "#74706A",
  },
};

export const projectDummyData = [
  {
    id: "project_001",

    title: "AI Workforce OS",

    description:
      "Complete workforce operating system for employee, team and project management.",

    tags: ["AI", "SaaS", "Internal", "Automation"],

    status: "ACTIVE",

    health: "HEALTHY",

    priority: "HIGH",

    department: "Engineering",

    teams: ["Backend Engineering", "Frontend Team", "Product Design"],

    manager: "Sarah Johnson",

    members: 18,

    progress: 72,

    completedTasks: 146,

    totalTasks: 204,

    dueDate: "2026-09-18",

    createdAt: "2026-01-08",

    updatedAt: "2026-07-04",
  },

  {
    id: "project_002",

    title: "Employee Mobile App",

    description:
      "Mobile application for attendance, tasks, approvals and company communication.",

    tags: ["Mobile", "Internal", "React Native"],

    status: "ACTIVE",

    health: "AT RISK",

    priority: "CRITICAL",

    department: "Engineering",

    teams: ["Frontend Team", "Backend Engineering"],

    manager: "David Chen",

    members: 12,

    progress: 48,

    completedTasks: 72,

    totalTasks: 150,

    dueDate: "2026-08-12",

    createdAt: "2026-02-02",

    updatedAt: "2026-07-03",
  },

  {
    id: "project_003",

    title: "Analytics Dashboard",

    description:
      "Executive analytics platform for workforce productivity and business insights.",

    tags: ["Analytics", "Dashboard", "Reports"],

    status: "ACTIVE",

    health: "HEALTHY",

    priority: "MEDIUM",

    department: "Product",

    teams: ["Backend Engineering", "Product Design"],

    manager: "Emma Wilson",

    members: 9,

    progress: 84,

    completedTasks: 95,

    totalTasks: 112,

    dueDate: "2026-10-02",

    createdAt: "2026-03-18",

    updatedAt: "2026-07-05",
  },

  {
    id: "project_004",

    title: "CRM Integration",

    description:
      "Integration between the workforce platform and enterprise CRM.",

    tags: ["Integration", "Enterprise", "API"],

    status: "ON HOLD",

    health: "CRITICAL",

    priority: "HIGH",

    department: "Sales",

    teams: ["Backend Engineering", "DevOps"],

    manager: "Alex Carter",

    members: 7,

    progress: 35,

    completedTasks: 41,

    totalTasks: 118,

    dueDate: "2026-08-28",

    createdAt: "2026-01-27",

    updatedAt: "2026-06-29",
  },

  {
    id: "project_005",

    title: "Customer Portal",

    description:
      "Customer self-service portal for support, billing and project tracking.",

    tags: ["Customer", "Portal", "Web"],

    status: "COMPLETED",

    health: "HEALTHY",

    priority: "LOW",

    department: "Product",

    teams: ["Frontend Team", "Backend Engineering", "Product Design"],

    manager: "Sophia Lee",

    members: 10,

    progress: 100,

    completedTasks: 132,

    totalTasks: 132,

    dueDate: "2026-06-30",

    createdAt: "2025-11-08",

    updatedAt: "2026-06-30",
  },
];
