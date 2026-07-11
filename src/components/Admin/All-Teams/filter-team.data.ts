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
];
