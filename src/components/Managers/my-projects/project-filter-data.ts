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

    // Basic
    name: "Workforce Mobile App",

    description:
      "Employee mobile application for task execution and proof submission.",

    status: "ACTIVE",

    priority: "CRITICAL",

    progress: 74,

    // Organization
    department: "Engineering",

    myRole: "Engineering Manager",

    connectedTeams: ["Frontend Team", "Backend Team", "QA Team"],

    members: 12,

    // Project Metrics
    totalTasks: 148,

    completedTasks: 109,

    activeTasks: 31,

    blockedTasks: 8,

    pendingApprovals: 6,

    pendingReviews: 9,

    completionRate: 92,

    weeklyVelocity: 38,

    focusToday: "38h",

    // Timeline
    currentSprint: "Sprint 18",

    estimatedCompletion: "18 Aug 2026",

    createdAt: "12 Jan 2026",

    lastUpdate: "2 hours ago",

    // Budget
    budget: "$48,000",

    // Health
    risk: "Low",

    deploymentStatus: "Testing",

    projectHealth: {
      status: "Healthy",
      message:
        "Development is progressing on schedule with no critical blockers.",
    },

    // Current Milestone
    milestone: {
      title: "Authentication Module",
      progress: 82,
    },

    // Team Performance
    topPerformer: {
      name: "Meet Jain",
      role: "Frontend Engineer",
      completedTasks: 26,
      completionRate: 97,
    },
    // Recent Activity
    recentActivity: [
      {
        type: "TASK_COMPLETED",
        user: "Meet Jain",
        action: "completed",
        target: "Dashboard Widgets",
        time: "8 min ago",
      },
      {
        type: "TASK_ASSIGNED",
        user: "Sarah Johnson",
        action: "assigned",
        target: "Authentication Flow",
        time: "21 min ago",
      },
      {
        type: "COMMENT",
        user: "Emily Brown",
        action: "commented on",
        target: "Design Review",
        time: "47 min ago",
      },
      {
        type: "APPROVAL",
        user: "David Wilson",
        action: "approved",
        target: "Regression Testing",
        time: "1 hour ago",
      },
      {
        type: "BUG_FIXED",
        user: "Ryan Cooper",
        action: "resolved",
        target: "Login API Issue",
        time: "2 hours ago",
      },
    ],

    activityCount: 18,

    // Member Preview
    membersPreview: [
      {
        name: "Meet Jain",
        role: "Frontend Engineer",
        currentTask: "Building Dashboard Widgets",
        progress: 82,
      },
      {
        name: "Emily Brown",
        role: "UI Designer",
        currentTask: "Design Review",
        progress: 74,
      },
      {
        name: "Ryan Cooper",
        role: "Flutter Developer",
        currentTask: "Authentication Flow",
        progress: 65,
      },
      {
        name: "David Wilson",
        role: "QA Engineer",
        currentTask: "Regression Testing",
        progress: 88,
      },
      {
        name: "Sophia Lee",
        role: "UX Designer",
        currentTask: "Prototype Updates",
        progress: 71,
      },
    ],
  },
];
