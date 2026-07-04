// ===============================
// DEFAULT FILTER VALUES
// ===============================

export const PEOPLE_DEFAULTS = {
  team: "All Teams",
  department: "All Department",
  status: "All Status",
  role: "All role",
  sort: "Sort By",
  jobTitle: "All Job Title",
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

export const peopleDepartmentOptions = [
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
  { label: "On Leave" },
  { label: "Offline" },
  { label: "InActive" },
];

export const peopleSortOptions = [
  { label: "Last Active" },
  { label: "Recently Joined" },
  { label: "Name (A-Z)" },
  { label: "Name (Z-A)" },
  { label: "Highest Productivity" },
  { label: "Most Active" },
];

export const peopleJobTitleOptions = [
  { label: "Software Engineer" },
  { label: "Machine Engineer" },
  { label: "Hardware Engineer" },
  { label: "Robotics Engineer" },
  { label: "Space Engineer" },
];

export const peopleRoleOptions = [{ label: "Employee" }, { label: "Manager" }];

// ===============================
// FILTER PILL COLORS
// ===============================

export const PEOPLE_PILL_COLORS = {
  team: {
    bg: "rgba(109,178,248,0.12)",
    border: "rgba(109,178,248,0.22)",
    text: "#8ABEF5",
  },

  department: {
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

  jobTitle: {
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
  role: {
    bg: "rgba(158,152,143,0.10)",
    border: "rgba(158,152,143,0.18)",
    text: "#B9B2AA",
  },
};

export const PEOPLE_ROW_COLORS = {
  team: {
    bg: "rgba(109,178,248,0.10)",
    text: "#8ABEF5",
  },

  department: {
    bg: "rgba(115,210,159,0.10)",
    text: "#73D29F",
  },

  status: {
    bg: "rgba(158,152,143,0.08)",
    text: "#B9B2AA",
  },

  jobTitle: {
    bg: "rgba(240,184,90,0.08)",
    text: "#E6BE72",
  },

  sort: {
    bg: "rgba(132,145,158,0.08)",
    text: "#AEB9C5",
  },
  role: {
    bg: "rgba(132,145,158,0.08)",
    text: "#AEB9C5",
  },
};
