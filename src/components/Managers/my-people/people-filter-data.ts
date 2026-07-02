// people-filter-data.ts

// ===============================
// DEFAULT FILTER VALUES
// ===============================

export const PEOPLE_DEFAULTS = {
  team: "All Teams",
  project: "All Projects",
  status: "All Status",
  activity: "All Activity",
  sort: "Sort By",
};

// ===============================
// DROPDOWN OPTIONS
// ===============================

export const peopleTeamOptions = [
  { label: "Engineering" },
  { label: "Design" },
  { label: "Marketing" },
  { label: "Sales" },
  { label: "Operations" },
  { label: "QA" },
  { label: "Human Resources" },
  { label: "Finance" },
];

export const peopleProjectOptions = [
  { label: "Workforce OS" },
  { label: "Employee Mobile App" },
  { label: "Customer Portal" },
  { label: "AI Dashboard" },
  { label: "Sales Platform" },
  { label: "Marketing Automation" },
  { label: "QA Automation" },
  { label: "Operations Dashboard" },
];

export const peopleStatusOptions = [
  { label: "Active" },
  { label: "Busy" },
  { label: "Away" },
  { label: "Offline" },
  { label: "On Leave" },
];

export const peopleActivityOptions = [
  { label: "In Focus" },
  { label: "Working" },
  { label: "Idle" },
  { label: "Reviewing Tasks" },
  { label: "Meeting" },
  { label: "Needs Attention" },
];

export const peopleSortOptions = [
  { label: "Last Active" },
  { label: "Recently Joined" },
  { label: "Name (A-Z)" },
  { label: "Name (Z-A)" },
  { label: "Highest Productivity" },
  { label: "Most Active" },
];

// ===============================
// FILTER PILL COLORS
// ===============================

export const PEOPLE_PILL_COLORS = {
  team: {
    bg: "rgba(109,178,248,0.12)",
    border: "rgba(109,178,248,0.22)",
    text: "#8ABEF5",
  },

  project: {
    bg: "rgba(115,210,159,0.12)",
    border: "rgba(115,210,159,0.22)",
    text: "#73D29F",
  },

  // Warm muted stone
  status: {
    bg: "rgba(158,152,143,0.10)",
    border: "rgba(158,152,143,0.18)",
    text: "#B9B2AA",
  },

  activity: {
    bg: "rgba(240,184,90,0.10)",
    border: "rgba(240,184,90,0.18)",
    text: "#E6BE72",
  },

  // Cool muted gray
  sort: {
    bg: "rgba(132,145,158,0.10)",
    border: "rgba(132,145,158,0.18)",
    text: "#AEB9C5",
  },
};

export const PEOPLE_ROW_COLORS = {
  team: {
    bg: "rgba(109,178,248,0.10)",
    text: "#8ABEF5",
  },

  project: {
    bg: "rgba(115,210,159,0.10)",
    text: "#73D29F",
  },

  status: {
    bg: "rgba(158,152,143,0.08)",
    text: "#B9B2AA",
  },

  activity: {
    bg: "rgba(240,184,90,0.08)",
    text: "#E6BE72",
  },

  sort: {
    bg: "rgba(132,145,158,0.08)",
    text: "#AEB9C5",
  },
};
