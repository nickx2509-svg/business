export type Role = "ADMIN" | "MANAGER" | "EMPLOYEE";
export type Widget = { id: string; title: string; span: "full" | "half"; roles: Role[] };
const ALL: Role[] = ["ADMIN", "MANAGER", "EMPLOYEE"];
const STAFF: Role[] = ["ADMIN", "MANAGER"];

/* The default order is the order of this list */
export const WIDGETS: Widget[] = [
  { id: "scorecard", title: "Scorecard", span: "full", roles: ALL },
  { id: "bulletin", title: "Company bulletin", span: "full", roles: ALL },
  { id: "priorities", title: "Priorities", span: "half", roles: ALL },
  { id: "approvals", title: "Pending approval", span: "half", roles: STAFF },
  { id: "exceptions", title: "Exceptions", span: "full", roles: ALL },
  { id: "throughput", title: "Throughput", span: "half", roles: STAFF },
  { id: "portfolio", title: "Portfolio", span: "half", roles: ALL },
  { id: "schedule", title: "Schedule", span: "half", roles: ALL },
  { id: "stages", title: "Work by stage", span: "half", roles: ALL },
  { id: "capacity", title: "Team capacity", span: "half", roles: STAFF },
  { id: "deptcap", title: "Capacity by department", span: "half", roles: ["ADMIN"] },
  { id: "licenses", title: "Licenses", span: "half", roles: ["ADMIN"] },
  { id: "setup", title: "Getting started", span: "half", roles: ["ADMIN"] },
  { id: "activity", title: "Activity log", span: "half", roles: ALL },
];

export const widgetsFor = (role: Role) => WIDGETS.filter((w) => w.roles.includes(role));

/* saved order + anything new that was added later, limited to what this role may see */
export function resolveLayout(role: Role, order: string[], hidden: string[]) {
  const ids = widgetsFor(role).map((w) => w.id);
  const ordered = [...order.filter((i) => ids.includes(i)), ...ids.filter((i) => !order.includes(i))];
  return { ordered, hidden: hidden.filter((i) => ids.includes(i)) };
}