export const teams = [
  {
    id: "team_1",
    name: "Frontend Team",
    manager: "Sarah Johnson",
    department: "Product Engineering",
    description: "...",
    members: 8,
    activeTasks: 24,
    createdAt: "Jan 2026",
    status: "ACTIVE",
    lastActivity: "2 hours ago",

    // 👇 Add everything the drawer needs here
    role: "Frontend Engineer",

    progress: 82,

    joinedDate: "12 Mar 2026",

    health: "Healthy",

    projects: 5,

    sprintGoal: "Finish Employee Dashboard before Sprint 12.",

    meeting: {
      title: "Weekly Team Sync",
      day: "Monday",
      time: "10:00 AM",
    },

    myTasks: {
      total: 12,
      completed: 8,
      inProgress: 3,
      overdue: 1,
    },

    hierarchy: {
      workspace: "Business OS",
      department: "Product Engineering",
      team: "Frontend Team",
      manager: "Sarah Johnson",
      role: "Frontend Engineer",
    },

    teammates: [
      {
        name: "Alex",
        role: "Frontend Engineer",
        status: "Online",
      },
      {
        name: "Emily",
        role: "UI Designer",
        status: "Working",
      },
      {
        name: "David",
        role: "QA Engineer",
        status: "Offline",
      },
    ],

    recentActivity: [
      {
        text: "Sarah assigned Dashboard task",
        time: "15 min ago",
      },
      {
        text: "Sprint planning completed",
        time: "2 hours ago",
      },
    ],

    quickInfo: {
      created: "January 2026",
      timezone: "IST",
      location: "Mumbai",
      communication: "Slack",
    },
  },
];
