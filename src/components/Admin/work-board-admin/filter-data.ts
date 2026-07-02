// ─────────────────────────────────────────────────────────────────────────────
// filter-data.ts
//
// PURPOSE: Every constant, type, and color used by the Filter UI lives here.
//
// LATER — when you want real data:
//   1. Create a hook file e.g. useFilterData.ts
//   2. Fetch from your API inside that hook
//   3. Pass the result as props to <Filter /> in your page
//   4. This file becomes your "fallback / skeleton" data
//
// FILE STRUCTURE:
//   filter-data.ts   ← YOU ARE HERE  (data + types + colors)
//   Filter.tsx       ← UI only       (imports everything from here)
// ─────────────────────────────────────────────────────────────────────────────

// ─── Types ───────────────────────────────────────────────────────────────────

export type DropdownKey = "status" | "units" | "people" | "priority" | null;

export interface StatusOption {
  label: string;
  color: string;
}

export interface PriorityOption {
  label: string;
  color: string;
  icon: string | null;
}

export interface SummaryStat {
  label: string;
  value: number;
  color: string;
}

// Color config for each pill's active state
export interface PillColor {
  bg: string;
  border: string;
  text: string;
  chevron: string;
}

// Color config for each dropdown row's selected state
export interface RowColor {
  bg: string;
  text: string;
}

// ─── Dropdown Options ────────────────────────────────────────────────────────

export const statusOptions: StatusOption[] = [
  {
    label: "IN_FOCUS",
    color: "#9B80E8",
  },

  {
    label: "QUEUED",
    color: "#8A8780",
  },

  {
    label: "COMMITTED",
    color: "#D4A85A",
  },

  {
    label: "PROOF_SUBMITTED",
    color: "#E8884A",
  },

  {
    label: "BLOCKED",
    color: "#D4A85A",
  },

  {
    label: "VERIFIED",
    color: "#52C48A",
  },

  {
    label: "REJECTED",
    color: "#E86060",
  },

  {
    label: "CLOSED",
    color: "#5F5B55",
  },
];
export const unitOptions: string[] = [
  "All Units",
  "Sales Team",
  "Design Team",
  "Engineering",
  "Marketing",
];

export const peopleOptions: string[] = [
  "All People",
  "Riya Sharma",
  "Ahmed Khan",
  "Priya Patel",
  "James Park",
  "Sara Khan",
];

export const priorityOptions: PriorityOption[] = [
  {
    label: "All Priority",
    color: "",
    icon: null,
  },

  {
    label: "HIGH",
    color: "#E86060",
    icon: "🔴",
  },

  {
    label: "MEDIUM",
    color: "#E8A030",
    icon: "🟡",
  },

  {
    label: "LOW",
    color: "#52C48A",
    icon: "🟢",
  },
];

// ─── Summary Stats ───────────────────────────────────────────────────────────
// Later: replace these hardcoded values with data from your API hook

export const summaryStats: SummaryStat[] = [
  { label: "Active", value: 24, color: "#52C48A" },
  { label: "Hold", value: 3, color: "#E8A030" },
  { label: "Review", value: 8, color: "#E8884A" },
];

// ─── Color Config ────────────────────────────────────────────────────────────
// Controls what color each pill + dropdown uses when active/selected.
// Change colors here — Filter.tsx never needs to know about colors.

export const PILL_COLORS: Record<string, PillColor> = {
  status: {
    bg: "rgba(155,128,232,0.12)",
    border: "rgba(155,128,232,0.45)",
    text: "#C4B0FF",
    chevron: "#9B80E8",
  },
  units: {
    bg: "rgba(82,196,138,0.12)",
    border: "rgba(82,196,138,0.45)",
    text: "#7EDBA8",
    chevron: "#52C48A",
  },
  people: {
    bg: "rgba(107,178,248,0.12)",
    border: "rgba(107,178,248,0.45)",
    text: "#6DB2F8",
    chevron: "#6DB2F8",
  },
  priority: {
    bg: "rgba(232,160,48,0.12)",
    border: "rgba(232,160,48,0.45)",
    text: "#F0B84A",
    chevron: "#E8A030",
  },
};

export const ROW_COLORS: Record<string, RowColor> = {
  status: { bg: "rgba(155,128,232,0.12)", text: "#C4B0FF" },
  units: { bg: "rgba(82,196,138,0.12)", text: "#7EDBA8" },
  people: { bg: "rgba(107,178,248,0.12)", text: "#6DB2F8" },
  priority: { bg: "rgba(232,160,48,0.12)", text: "#F0B84A" },
};

// ─── Default Filter State ────────────────────────────────────────────────────
// The "unselected" label for each pill. Change text here if needed.

export const DEFAULTS = {
  status: "All Status",
  units: "All Units",
  people: "All People",
  priority: "All Priority",
} as const;
