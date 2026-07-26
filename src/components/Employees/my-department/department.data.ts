// department.data.ts

export interface EmployeeDepartment {
  id: string;

  // Basic
  name: string;
  description: string;
  icon: string;
  color: string;

  status: "ACTIVE" | "INACTIVE";

  // Leadership
  departmentHead: {
    id: string;
    name: string;
    avatar: string;
    email: string;
    designation: string;
  };

  myManager: {
    id: string;
    name: string;
    avatar: string;
    designation: string;
  };

  myTeam: {
    id: string;
    name: string;
    totalMembers: number;
  };

  // Organization
  totalEmployees: number;
  totalTeams: number;
  totalProjects: number;

  // Department Work
  activeProjects: number;
  activeTasks: number;
  completedThisMonth: number;
  underReview: number;
  blockedTasks: number;

  // Performance
  productivity: number;
  qualityScore: number;
  departmentHealth: number;

  // Financial (visibility controlled by settings)
  budget: {
    total: string;
    used: string;
    remaining: string;
    visible: boolean;
  };

  // Mission
  mission: string;

  // Technologies
  technologies: string[];

  // Current Projects
  projects: {
    id: string;
    name: string;
    status: "Planning" | "Active" | "Completed";
    progress: number;
  }[];

  // Teams
  teams: {
    id: string;
    name: string;
    manager: string;
    members: number;
  }[];

  // Department Announcements
  announcements: {
    id: string;
    title: string;
    date: string;
  }[];

  // Recent Activity
  recentActivity: {
    id: string;
    text: string;
    time: string;
  }[];

  createdAt: string;
}

export const employeeDepartment: EmployeeDepartment = {
  id: "DEPT-001",

  name: "Engineering",

  description:
    "Responsible for building, maintaining and scaling all company software products.",

  icon: "💻",

  color: "#6B8AF7",

  status: "ACTIVE",

  departmentHead: {
    id: "USR-001",
    name: "Rahul Shah",
    avatar: "/avatars/rahul.png",
    email: "rahul@argus.ai",
    designation: "Head of Engineering",
  },

  myManager: {
    id: "USR-014",
    name: "Rahul Shah",
    avatar: "/avatars/rahul.png",
    designation: "Engineering Manager",
  },

  myTeam: {
    id: "TEAM-001",
    name: "Backend Engineering",
    totalMembers: 14,
  },

  totalEmployees: 62,

  totalTeams: 5,

  totalProjects: 8,

  activeProjects: 5,

  activeTasks: 173,

  completedThisMonth: 286,

  underReview: 21,

  blockedTasks: 4,

  productivity: 91,

  qualityScore: 4.8,

  departmentHealth: 95,

  budget: {
    total: "£1.8M",
    used: "£1.21M",
    remaining: "£590K",
    visible: true,
  },

  mission:
    "Build world-class workforce software that helps companies execute work efficiently.",

  technologies: [
    "React",
    "Next.js",
    "TypeScript",
    "Node.js",
    "MongoDB",
    "Docker",
    "AWS",
    "OpenAI",
  ],

  projects: [
    {
      id: "PROJ-001",
      name: "Argus Workforce OS",
      status: "Active",
      progress: 86,
    },
    {
      id: "PROJ-002",
      name: "Admin Console",
      status: "Active",
      progress: 68,
    },
    {
      id: "PROJ-003",
      name: "HR Core",
      status: "Planning",
      progress: 12,
    },
    {
      id: "PROJ-004",
      name: "Billing Platform",
      status: "Completed",
      progress: 100,
    },
  ],

  teams: [
    {
      id: "TEAM-001",
      name: "Backend Engineering",
      manager: "Rahul Shah",
      members: 14,
    },
    {
      id: "TEAM-002",
      name: "Frontend Engineering",
      manager: "Emily Brown",
      members: 12,
    },
    {
      id: "TEAM-003",
      name: "Mobile Engineering",
      manager: "David Wilson",
      members: 10,
    },
    {
      id: "TEAM-004",
      name: "DevOps",
      manager: "Priya Patel",
      members: 8,
    },
    {
      id: "TEAM-005",
      name: "QA Engineering",
      manager: "Ryan Cooper",
      members: 18,
    },
  ],

  announcements: [
    {
      id: "ANN-001",
      title: "Engineering Town Hall this Friday at 4:00 PM",
      date: "Today",
    },
    {
      id: "ANN-002",
      title: "New coding standards released",
      date: "Yesterday",
    },
    {
      id: "ANN-003",
      title: "Hackathon registrations are now open",
      date: "3 days ago",
    },
  ],

  recentActivity: [
    {
      id: "ACT-001",
      text: "Rahul Shah approved 12 submitted tasks.",
      time: "15 min ago",
    },
    {
      id: "ACT-002",
      text: "Backend Engineering reached 94% productivity.",
      time: "1 hour ago",
    },
    {
      id: "ACT-003",
      text: "Argus Workforce OS reached 86% completion.",
      time: "Today",
    },
    {
      id: "ACT-004",
      text: "Three new engineers joined the department.",
      time: "Yesterday",
    },
  ],

  createdAt: "2025-08-15",
};
