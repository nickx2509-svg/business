
import type { Role } from "./home.types";

export type { Role } from "./home.types";

export type Widget = {
  id: string;
  title: string;
  description: string;
  span: "full" | "half";
  roles: Role[];
};

const ALL: Role[] = [
  "ADMIN",
  "MANAGER",
  "EMPLOYEE",
];

const STAFF: Role[] = [
  "ADMIN",
  "MANAGER",
];

export const WIDGETS: Widget[] = [
  {
    id: "scorecard",
    title: "Work overview",
    description: "Your current work statistics",
    span: "full",
    roles: ALL,
  },
  {
    id: "bulletin",
    title: "Company bulletin",
    description: "Important company announcements",
    span: "full",
    roles: ALL,
  },
  {
    id: "exceptions",
    title: "Needs attention",
    description: "Overdue work and exceptions",
    span: "full",
    roles: ALL,
  },
  {
    id: "approvals",
    title: "Pending approval",
    description: "Work waiting for your review",
    span: "full",
    roles: STAFF,
  },
  {
    id: "priorities",
    title: "Priorities",
    description: "Work that matters right now",
    span: "full",
    roles: ALL,
  },
  {
    id: "workspace",
    title: "Your workspace",
    description: "Teams, people and departments",
    span: "full",
    roles: ALL,
  },
  {
    id: "schedule",
    title: "Schedule",
    description: "Your upcoming meetings",
    span: "full",
    roles: ALL,
  },
  {
    id: "stages",
    title: "Work by stage",
    description: "Current task distribution",
    span: "full",
    roles: ALL,
  },
  {
    id: "setup",
    title: "Getting started",
    description: "Complete your workspace setup",
    span: "full",
    roles: ["ADMIN"],
  },
];

export function widgetsFor(role: Role) {
  return WIDGETS.filter(
    (widget) => widget.roles.includes(role)
  );
}

export function resolveLayout(
  role: Role,
  order: string[],
  hidden: string[]
) {
  const ids = widgetsFor(role).map(
    (widget) => widget.id
  );

  const validOrder = [
    ...new Set(
      order.filter((id) => ids.includes(id))
    ),
  ];

  return {
    ordered: [
      ...validOrder,
      ...ids.filter(
        (id) => !validOrder.includes(id)
      ),
    ],

    hidden: [
      ...new Set(
        hidden.filter((id) => ids.includes(id))
      ),
    ],
  };
}
