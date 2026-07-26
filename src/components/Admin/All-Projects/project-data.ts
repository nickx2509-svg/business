export const people = [
  // ============================
  // EMPLOYEE
  // ============================
  {
    id: "EMP-001",

    // Basic
    name: "Meet Jain",
    email: "meet@company.com",
    avatar: "/avatars/avatar-1.png",

    // Organization
    role: "EMPLOYEE",

    globalJobTitle: "Software Engineer",

    department: "Engineering",

    reportingManager: "Emma Wilson",

    status: "ACTIVE",

    executionHealth: "Healthy",

    // Performance
    productivity: 94,

    quality: 92,

    workload: 71,

    focusToday: "5h 12m",

    // Teams
    teams: [
      {
        name: "Frontend Team",
        teamRole: "Frontend Engineer",
      },
      {
        name: "AI Platform",
        teamRole: "Authentication Lead",
      },
    ],

    // Projects
    projects: ["Workforce OS", "AI Dashboard", "Employee Mobile App"],

    // Task Metrics
    totalTasks: 148,

    completedTasks: 129,

    activeTasks: 15,

    blockedTasks: 4,

    pendingReviews: 2,

    // Current Work
    currentTask: "Dashboard Widgets",

    currentProject: "Workforce OS",

    // Activity
    lastActive: "2 min ago",

    joinedAt: "12 Jan 2025",
  },

  // ============================
  // MANAGER
  // ============================
  {
    id: "MGR-001",

    // Basic
    name: "Emma Wilson",

    email: "emma@company.com",

    avatar: "/avatars/avatar-5.png",

    // Organization
    role: "MANAGER",

    globalJobTitle: "Engineering Manager",

    department: "Engineering",

    reportingManager: "Sarah Johnson",

    status: "ACTIVE",

    executionHealth: "Healthy",

    // Performance
    productivity: 91,

    quality: 95,

    workload: 83,

    focusToday: "3h 48m",

    // Teams Managed
    managingTeams: ["Frontend Team", "Backend Team", "AI Platform"],

    // Projects Managed
    managingProjects: [
      "Workforce OS",
      "Employee Mobile App",
      "Authentication Service",
    ],

    // Leadership Metrics
    directReports: 18,

    pendingApprovals: 9,

    pendingReviews: 14,

    activeProjects: 3,

    // Team Metrics
    totalTasks: 418,

    completedTasks: 337,

    activeTasks: 63,

    blockedTasks: 18,

    // Current Work
    currentPriority: "Sprint 18 Planning",

    currentProject: "Workforce OS",

    // Activity
    lastActive: "Now",

    joinedAt: "01 Aug 2023",
  },
];
