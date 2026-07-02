export const managerTasks = [
  {
    _id: "1",
    title: "Redesign Landing Page",
    status: "IN_FOCUS",
    priority: "HIGH",

    assignedToUserId: {
      _id: "u1",
      name: "Riya Sharma",
    },

    projectId: {
      title: "Website Revamp",
    },

    unit: "Design",

    completionPercentage: 75,

    expectedMinutes: 480,

    deadline: "2026-06-25",
  },

  {
    _id: "2",
    title: "Deploy Production Build",
    status: "PROOF_SUBMITTED",
    priority: "HIGH",

    assignedToUserId: {
      _id: "u2",
      name: "Ahmed Khan",
    },

    projectId: {
      title: "Argus Platform",
    },

    unit: "Engineering",

    completionPercentage: 100,

    expectedMinutes: 600,

    deadline: "2026-06-22",
  },

  {
    _id: "3",
    title: "Marketing Campaign Assets",
    status: "BLOCKED",
    priority: "MEDIUM",

    assignedToUserId: {
      _id: "u3",
      name: "Priya Patel",
    },

    projectId: {
      title: "Q3 Campaign",
    },

    unit: "Marketing",

    completionPercentage: 40,

    expectedMinutes: 300,

    deadline: "2026-06-28",
  },

  {
    _id: "4",
    title: "Dashboard Analytics",
    status: "VERIFIED",
    priority: "LOW",

    assignedToUserId: {
      _id: "u4",
      name: "James Park",
    },

    projectId: {
      title: "Business OS",
    },

    unit: "Engineering",

    completionPercentage: 100,

    expectedMinutes: 240,

    deadline: "2026-06-20",
  },

  {
    _id: "5",
    title: "Customer Feedback Review",
    status: "QUEUED",
    priority: "MEDIUM",

    assignedToUserId: {
      _id: "u5",
      name: "Sara Khan",
    },

    projectId: {
      title: "Customer Success",
    },

    unit: "Operations",

    completionPercentage: 0,

    expectedMinutes: 120,

    deadline: "2026-06-30",
  },
];
