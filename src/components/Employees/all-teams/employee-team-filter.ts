// employee-team-filter-data.ts

// ===============================
// DEFAULT FILTER VALUES
// ===============================

export const EMPLOYEE_TEAM_DEFAULTS = {
  status: "All Status",
  sort: "Sort By",
};

// ===============================
// DROPDOWN OPTIONS
// ===============================

export const employeeTeamStatusOptions = [
  { label: "Active" },
  { label: "Archived" },
];

export const employeeTeamSortOptions = [
  { label: "Name (A-Z)" },
  { label: "Recently Joined" },
  { label: "Most Members" },
  { label: "Most Projects" },
];

// ===============================
// FILTER PILL COLORS
// ===============================

export const EMPLOYEE_TEAM_PILL_COLORS = {
  status: {
    bg: "rgba(115,210,159,0.12)",
    border: "rgba(115,210,159,0.22)",
    text: "#73D29F",
  },

  sort: {
    bg: "rgba(132,145,158,0.10)",
    border: "rgba(132,145,158,0.18)",
    text: "#AEB9C5",
  },
};

// ===============================
// DROPDOWN ACTIVE ROW COLORS
// ===============================

export const EMPLOYEE_TEAM_ROW_COLORS = {
  status: {
    bg: "rgba(115,210,159,0.10)",
    text: "#73D29F",
  },

  sort: {
    bg: "rgba(132,145,158,0.08)",
    text: "#AEB9C5",
  },
};