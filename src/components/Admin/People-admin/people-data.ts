export const peopleData = [
  {
    id: "EMP-001",

    name: "Sarah Johnson",
    email: "sarah@workforceos.com",
    avatar: "/avatars/avatar-1.png",

    role: "EMPLOYEE",
    employeeId: "EMP-001",
    globalJobTitle: "Senior Frontend Engineer",

    department: "Engineering",

    manager: {
      name: "Emma Wilson",
      role: "Engineering Manager",
    },

    teamAssignments: [
      {
        team: "Frontend Team",
        role: "Frontend Engineer",
      },
      {
        team: "AI Platform",
        role: "Authentication Lead",
      },
      {
        team: "Design System",
        role: "UI Reviewer",
      },
    ],

    projectAssignments: [
      {
        project: "Workforce OS",
        status: "Working",
      },
      {
        project: "Employee Mobile App",
        status: "Review",
      },
      {
        project: "AI Dashboard",
        status: "Planning",
      },
    ],

    joinedAt: "12 Jan 2025",

    status: "ACTIVE",
    executionHealth: "Healthy",

    lastActive: "2 min ago",

    productivity: 94,
    quality: 80,
    workload: 72,

    totalTasks: 148,
    completedTasks: 129,
    activeTasks: 15,
    blockedTasks: 4,

    pendingReview: 2,

    focusToday: "5h 12m",
    focusWeek: "24h 48m",

    currentTask: "Build Manager Dashboard",

    currentProject: "Workforce OS",

    recentActivity: [
      "Completed Dashboard Widget",
      "Submitted Authentication Module",
      "Reviewed API Documentation",
      "Started Sprint 18 Planning",
      "Joined AI Platform Team",
    ],
  },
  {
    id: "MGR-001",

    name: "Emma Wilson",
    email: "emma@workforceos.com",
    avatar: "/avatars/avatar-5.png",

    role: "MANAGER",

    employeeId: "MGR-001",

    globalJobTitle: "Engineering Manager",

    department: "Engineering",

    manager: {
      name: "Sarah Johnson",
      role: "Director of Engineering",
    },

    // Teams this manager owns
    ownedTeams: [
      {
        team: "Frontend Team",
        role: "Engineering Manager",
      },
      {
        team: "Backend Team",
        role: "Engineering Manager",
      },
      {
        team: "AI Platform",
        role: "Engineering Manager",
      },
    ],

    // Projects this manager owns
    ownedProjects: [
      {
        project: "Workforce OS",
        status: "Active",
      },
      {
        project: "Employee Mobile App",
        status: "Testing",
      },
      {
        project: "Authentication Service",
        status: "Planning",
      },
    ],

    joinedAt: "01 Aug 2023",

    status: "ACTIVE",

    executionHealth: "Healthy",

    lastActive: "Now",

    // Performance
    productivity: 91,

    quality: 95,

    workload: 83,

    // Team Metrics
    directReports: 18,

    activeProjects: 3,

    totalTasks: 418,

    completedTasks: 337,

    activeTasks: 63,

    blockedTasks: 18,

    pendingApprovals: 9,

    pendingReview: 14,

    focusToday: "3h 48m",

    focusWeek: "21h 34m",

    currentTask: "Sprint Planning & Team Reviews",

    currentProject: "Workforce OS",

    recentActivity: [
      "Approved 4 task submissions",
      "Assigned Backend Team to Authentication Service",
      "Reviewed Sprint 18 Planning",
      "Approved Design Review",
      "Created Frontend Sprint Backlog",
    ],
  },
];
