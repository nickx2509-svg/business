// /components/header/header.data.ts

export interface SearchResult {
  id: string;
  type: "task" | "employee" | "team";
  title: string;
  subtitle: string;
  status?: string;
  href: string;
}

export const STATUS_DOT: Record<string, string> = {
  focus: "#3b82f6",
  committed: "#f59e0b",
  blocked: "#ef4444",
  verified: "#10b981",
};
