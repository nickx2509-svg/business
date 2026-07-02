export const PROJECT_DEFAULTS = {
  status: "All Status",
  priority: "All Priority",
  department: "All Departments",
  sort: "Sort By",
};

export const projectStatusOptions = [
  { label: "Planning" },
  { label: "Active" },
  { label: "On Hold" },
  { label: "Completed" },
  { label: "At Risk" },
];

export const projectPriorityOptions = [
  { label: "Critical" },
  { label: "High" },
  { label: "Medium" },
  { label: "Low" },
];

export const projectDepartmentOptions = [
  { label: "Engineering" },
  { label: "Design" },
  { label: "Marketing" },
  { label: "Sales" },
  { label: "Operations" },
];

export const projectSortOptions = [
  { label: "Newest" },
  { label: "Oldest" },
  { label: "Highest Progress" },
  { label: "Lowest Progress" },
  { label: "Due Soon" },
  { label: "Most Tasks" },
];

export const PROJECT_PILL_COLORS = {
  status: {
    bg: "rgba(109,178,248,0.12)",
    border: "rgba(109,178,248,0.22)",
    text: "#8ABEF5",
  },

  priority: {
    bg: "rgba(232,96,96,0.12)",
    border: "rgba(232,96,96,0.22)",
    text: "#E87B7B",
  },

  department: {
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

export const PROJECT_ROW_COLORS = {
  status: {
    bg: "rgba(109,178,248,0.10)",
    text: "#8ABEF5",
  },

  priority: {
    bg: "rgba(232,96,96,0.10)",
    text: "#E87B7B",
  },

  department: {
    bg: "rgba(82,196,138,0.10)",
    text: "#73D29F",
  },

  sort: {
    bg: "rgba(168,139,250,0.10)",
    text: "#BDA5FF",
  },
};

export const projects = [
  {
    id: "proj_001",

    name: "Workforce Mobile App",

    description:
      "Employee mobile application for task execution and proof submission.",

    department: "Engineering",

    priority: "Critical",

    status: "Active",

    progress: 74,

    manager: "Sarah Johnson",

    team: "Frontend Team",

    members: 12,

    totalTasks: 148,

    completedTasks: 109,

    activeTasks: 31,

    blockedTasks: 8,

    budget: "$48,000",

    dueDate: "15 Aug 2026",

    createdAt: "12 Jan 2026",

    lastUpdate: "2 hours ago",

    risk: "Low",
  },

  {
    id: "proj_002",

    name: "Customer Portal Redesign",

    description: "Modernization of customer dashboard and account experience.",

    department: "Design",

    priority: "High",

    status: "Active",

    progress: 61,

    manager: "Emma Wilson",

    team: "Design Team",

    members: 8,

    totalTasks: 92,

    completedTasks: 56,

    activeTasks: 29,

    blockedTasks: 7,

    budget: "$22,000",

    dueDate: "30 Jul 2026",

    createdAt: "04 Feb 2026",

    lastUpdate: "5 hours ago",

    risk: "Medium",
  },

  {
    id: "proj_003",

    name: "Sales Intelligence Platform",

    description: "AI-powered lead scoring and sales analytics platform.",

    department: "Sales",

    priority: "Critical",

    status: "At Risk",

    progress: 43,

    manager: "James Carter",

    team: "Sales Team",

    members: 14,

    totalTasks: 186,

    completedTasks: 81,

    activeTasks: 77,

    blockedTasks: 28,

    budget: "$71,000",

    dueDate: "12 Jul 2026",

    createdAt: "19 Dec 2025",

    lastUpdate: "1 day ago",

    risk: "High",
  },

  {
    id: "proj_004",

    name: "Marketing Automation",

    description: "Automated campaign management and lead nurturing workflows.",

    department: "Marketing",

    priority: "Medium",

    status: "Planning",

    progress: 18,

    manager: "Olivia Martin",

    team: "Marketing Team",

    members: 6,

    totalTasks: 54,

    completedTasks: 10,

    activeTasks: 16,

    blockedTasks: 2,

    budget: "$15,000",

    dueDate: "20 Sep 2026",

    createdAt: "01 Jun 2026",

    lastUpdate: "Today",

    risk: "Low",
  },

  {
    id: "proj_005",

    name: "Operations Dashboard",

    description: "Centralized operations reporting and KPI monitoring system.",

    department: "Operations",

    priority: "High",

    status: "Completed",

    progress: 100,

    manager: "David Chen",

    team: "Operations Team",

    members: 9,

    totalTasks: 122,

    completedTasks: 122,

    activeTasks: 0,

    blockedTasks: 0,

    budget: "$34,000",

    dueDate: "Completed",

    createdAt: "07 Oct 2025",

    lastUpdate: "3 weeks ago",

    risk: "None",
  },

  {
    id: "proj_006",

    name: "QA Automation Framework",

    description: "Automated testing infrastructure for product releases.",

    department: "Engineering",

    priority: "High",

    status: "On Hold",

    progress: 37,

    manager: "Michael Brown",

    team: "QA Team",

    members: 7,

    totalTasks: 78,

    completedTasks: 29,

    activeTasks: 22,

    blockedTasks: 27,

    budget: "$18,000",

    dueDate: "10 Oct 2026",

    createdAt: "15 Mar 2026",

    lastUpdate: "4 days ago",

    risk: "High",
  },
];
