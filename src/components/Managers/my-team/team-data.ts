export const managerTeams = [
  {
    id: "TEAM-001",

    name: "Backend Engineering",

    description: "Responsible for APIs, infrastructure and backend services.",

    status: "ACTIVE",

    // Metric cards
    totalTasks: 182,
    completedTasks: 161,
    activeTasks: 17,
    overdueTasks: 4,

    // Bottom row
    members: 14,
    activeProjects: 5,
    myRole: "Engineering Manager",
    pendingApprovals: 8,
    pendingReviews: 11,

    connectedProjects: [
      "Workforce OS",
      "Business Dashboard",
      "Authentication Service",
    ],

    department: "Engineering",

    budget: "$245,000",

    currentSprint: "Sprint 18",

    createdAt: "2025-01-12",

    // Right Panel
    topPerformer: {
      name: "Meet Jain",
      role: "Backend Engineer",
      completedTasks: 26,
      completionRate: 97,
    },
    membersPreview: [
      {
        name: "Meet Jain",
        role: "Backend Engineer",
      },
      {
        name: "James Walker",
        role: "Backend Engineer",
      },
      {
        name: "Sophia Lee",
        role: "DevOps Engineer",
      },
      {
        name: "Daniel Kim",
        role: "Backend Engineer",
      },
    ],

    teamHealth: {
      status: "Healthy",
      message: "Project delivery is on schedule with no major blockers.",
    },

    focusToday: "38h",
  },
];
