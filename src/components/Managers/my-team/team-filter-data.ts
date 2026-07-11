export const TEAM_DEFAULTS = {
  status: "All Status",
  health: "All Health",
  projects: "All Projects",
  sort: "Sort By",
};

export const teamSortOptions = [
  { label: "Newest First" },
  { label: "Most Members" },
  { label: "Most Active" },
  { label: "Needs Attention" },
  { label: "Pending Approval" },
];
export const TEAM_PILL_COLORS = {
  status: {
    bg: "rgba(109,178,248,0.12)",
    border: "rgba(109,178,248,0.20)",
    text: "#8ABEF5",
  },

  health: {
    bg: "rgba(82,196,138,0.12)",
    border: "rgba(82,196,138,0.20)",
    text: "#73D29F",
  },

  projects: {
    bg: "rgba(232,160,48,0.12)",
    border: "rgba(232,160,48,0.20)",
    text: "#F0B85A",
  },
};

export const TEAM_ROW_COLORS = {
  status: {
    bg: "rgba(109,178,248,0.08)",
    text: "#8ABEF5",
  },

  health: {
    bg: "rgba(82,196,138,0.08)",
    text: "#73D29F",
  },

  projects: {
    bg: "rgba(232,160,48,0.08)",
    text: "#F0B85A",
  },
};

export const teamStatusOptions = [
  { label: "ACTIVE" },
  { label: "PENDING" },
  { label: "REJECTED" },
];

export const teamHealthOptions = [
  { label: "Healthy" },
  { label: "Stable" },
  { label: "Needs Attention" },
];

export const teamProjectOptions = [
  { label: "AI Workforce OS" },
  { label: "Employee Mobile App" },
  { label: "Admin Dashboard" },
  { label: "Analytics Platform" },
  { label: "CRM Integration" },
  { label: "Customer Portal" },
];
