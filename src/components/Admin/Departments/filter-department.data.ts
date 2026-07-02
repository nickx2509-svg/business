export const DEPARTMENT_DEFAULTS = {
  status: "All Status",
  head: "All Heads",
  sort: "Sort By",
};

export const departmentStatusOptions = [
  { label: "Active" },
  { label: "Archived" },
];

export const departmentHeadOptions = [
  { label: "Sarah Johnson" },
  { label: "David Chen" },
  { label: "Emma Wilson" },
  { label: "Alex Carter" },
  { label: "Sophia Lee" },
];

export const departmentSortOptions = [
  { label: "Newest" },
  { label: "Oldest" },
  { label: "A-Z" },
  { label: "Most Employees" },
  { label: "Most Teams" },
  { label: "Most Projects" },
  { label: "Recently Updated" },
];

export const DEPARTMENT_PILL_COLORS = {
  status: {
    bg: "rgba(109,178,248,0.12)",
    border: "rgba(109,178,248,0.22)",
    text: "#8ABEF5",
  },

  head: {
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

export const DEPARTMENT_ROW_COLORS = {
  status: {
    bg: "rgba(109,178,248,0.10)",
    text: "#8ABEF5",
  },

  head: {
    bg: "rgba(82,196,138,0.10)",
    text: "#73D29F",
  },

  sort: {
    bg: "rgba(168,139,250,0.10)",
    text: "#BDA5FF",
  },
};

export const departmentDummyData = [
  {
    id: "dep_001",

    name: "Engineering",

    description:
      "Responsible for software engineering, platform architecture and product development.",

    head: "Sarah Johnson",

    status: "ACTIVE",

    employees: 148,

    teams: 12,

    projects: 34,

    completedProjects: 21,

    activeProjects: 13,

    budget: "$4.8M",

    location: "New York",

    email: "engineering@company.com",

    createdAt: "2025-01-12",

    updatedAt: "2026-05-18",
  },

  {
    id: "dep_002",

    name: "Product",

    description:
      "Owns product roadmap, customer requirements and feature planning.",

    head: "Alex Carter",

    status: "ACTIVE",

    employees: 43,

    teams: 5,

    projects: 18,

    completedProjects: 10,

    activeProjects: 8,

    budget: "$1.6M",

    location: "San Francisco",

    email: "product@company.com",

    createdAt: "2025-02-04",

    updatedAt: "2026-06-02",
  },

  {
    id: "dep_003",

    name: "Design",

    description:
      "Creates user experience, interface systems and design language.",

    head: "Emma Wilson",

    status: "ACTIVE",

    employees: 27,

    teams: 3,

    projects: 12,

    completedProjects: 8,

    activeProjects: 4,

    budget: "$820K",

    location: "London",

    email: "design@company.com",

    createdAt: "2025-03-01",

    updatedAt: "2026-05-26",
  },

  {
    id: "dep_004",

    name: "Marketing",

    description:
      "Handles growth marketing, campaigns, branding and digital presence.",

    head: "Sophia Lee",

    status: "ACTIVE",

    employees: 36,

    teams: 4,

    projects: 19,

    completedProjects: 12,

    activeProjects: 7,

    budget: "$1.2M",

    location: "Singapore",

    email: "marketing@company.com",

    createdAt: "2025-01-29",

    updatedAt: "2026-06-11",
  },

  {
    id: "dep_005",

    name: "Sales",

    description:
      "Responsible for enterprise sales, customer acquisition and revenue growth.",

    head: "David Chen",

    status: "ACTIVE",

    employees: 58,

    teams: 6,

    projects: 11,

    completedProjects: 5,

    activeProjects: 6,

    budget: "$2.1M",

    location: "Toronto",

    email: "sales@company.com",

    createdAt: "2025-02-20",

    updatedAt: "2026-06-20",
  },

  {
    id: "dep_006",

    name: "Human Resources",

    description:
      "Manages hiring, employee engagement, payroll and company culture.",

    head: "Olivia Brown",

    status: "ACTIVE",

    employees: 18,

    teams: 2,

    projects: 7,

    completedProjects: 5,

    activeProjects: 2,

    budget: "$650K",

    location: "Chicago",

    email: "hr@company.com",

    createdAt: "2025-01-16",

    updatedAt: "2026-04-28",
  },

  {
    id: "dep_007",

    name: "Finance",

    description:
      "Oversees financial planning, accounting, reporting and compliance.",

    head: "Michael Scott",

    status: "ACTIVE",

    employees: 22,

    teams: 3,

    projects: 8,

    completedProjects: 7,

    activeProjects: 1,

    budget: "$980K",

    location: "Dallas",

    email: "finance@company.com",

    createdAt: "2025-03-15",

    updatedAt: "2026-05-30",
  },

  {
    id: "dep_008",

    name: "Operations",

    description:
      "Improves operational efficiency, internal processes and execution.",

    head: "Daniel Moore",

    status: "ARCHIVED",

    employees: 31,

    teams: 4,

    projects: 10,

    completedProjects: 10,

    activeProjects: 0,

    budget: "$1.4M",

    location: "Berlin",

    email: "operations@company.com",

    createdAt: "2024-11-10",

    updatedAt: "2026-02-08",
  },
];
