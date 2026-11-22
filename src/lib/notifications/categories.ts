export const CATEGORIES = ["tasks", "projects", "teams", "people"] as const;
export type Category = (typeof CATEGORIES)[number] | "other";

const MAP: Record<string, Category> = {
  TASK_ASSIGNED: "tasks", PROOF_SUBMITTED: "tasks", TASK_VERIFIED: "tasks", CHANGES_REQUESTED: "tasks", TASK_COMMENT: "tasks",
  PROJECT_ADDED: "projects",
  TEAM_ADDED: "teams",
  INVITE_ACCEPTED: "people", ROLE_CHANGED: "people",
};

export const categoryOf = (type: string): Category => MAP[type] ?? "other";
export const typesOf = (c: string) => Object.keys(MAP).filter((t) => MAP[t] === c);