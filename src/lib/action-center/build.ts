import mongoose from "mongoose";

// ── small time helpers ────────────────────────────────────────────────────
export function timeAgo(date: Date | string): string {
  const diffMs = Date.now() - new Date(date).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "just now";
  if (diffMins < 60)
    return `${diffMins} minute${diffMins === 1 ? "" : "s"} ago`;
  const diffHrs = Math.floor(diffMins / 60);
  if (diffHrs < 24) return `${diffHrs} hour${diffHrs === 1 ? "" : "s"} ago`;
  const diffDays = Math.floor(diffHrs / 24);
  return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
}

function isSameDay(a: Date, b: Date) {
  return a.toDateString() === b.toDateString();
}

const TASK_PRIORITY_MAP: Record<string, "HIGH" | "MEDIUM" | "LOW"> = {
  URGENT: "HIGH",
  HIGH: "HIGH",
  MEDIUM: "MEDIUM",
  LOW: "LOW",
};

// deadline → action-center priority + human label
function getDeadlineInfo(
  deadline: Date | null | undefined,
  taskPriority: string,
) {
  const now = new Date();

  if (!deadline) {
    return {
      priority: TASK_PRIORITY_MAP[taskPriority] || "MEDIUM",
      label: "No deadline set",
    };
  }

  const d = new Date(deadline);

  if (d.getTime() < now.getTime()) {
    return { priority: "OVERDUE" as const, label: `Overdue · ${timeAgo(d)}` };
  }
  if (isSameDay(d, now)) {
    return { priority: "TODAY" as const, label: "Due Today" };
  }

  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (isSameDay(d, tomorrow)) {
    return {
      priority:
        taskPriority === "URGENT" || taskPriority === "HIGH"
          ? ("HIGH" as const)
          : ("MEDIUM" as const),
      label: "Due Tomorrow",
    };
  }

  return {
    priority: TASK_PRIORITY_MAP[taskPriority] || "MEDIUM",
    label: `Due ${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`,
  };
}

function variantForPriority(p: string) {
  if (p === "OVERDUE") return "danger";
  if (p === "TODAY") return "primary";
  if (p === "LOW") return "ghost";
  return "secondary";
}

// ── PRIORITY TAB (own tasks) ───────────────────────────────────────────────
export function buildPriorityItem(task: any) {
  const projectTitle = task.projectId?.title || null;

  if (task.status === "PROOF_SUBMITTED") {
    return {
      id: task._id.toString(),
      category: "TASK_REVIEW",
      priority: "LOW",
      title: task.title,
      subtitle: `Submitted ${timeAgo(task.updatedAt)} · Awaiting Review`,
      meta: projectTitle || "Personal Task",
      actionLabel: "View Status",
      actionVariant: "ghost",
      readOnly: true,
      tab: "priority",
    };
  }

  if (task.status === "REJECTED") {
    return {
      id: task._id.toString(),
      category: "TASK_COMMIT",
      priority: "HIGH",
      title: task.title,
      subtitle: task.reviewNote
        ? `Rejected · ${task.reviewNote}`
        : "Rejected · Needs fixes",
      meta: projectTitle || "Personal Task",
      actionLabel: "Fix & Resubmit",
      actionVariant: "danger",
      tab: "priority",
    };
  }

  const { priority, label } = getDeadlineInfo(task.deadline, task.priority);

  if (task.status === "COMMITTED") {
    return {
      id: task._id.toString(),
      category: "TASK_START",
      priority,
      title: task.title,
      subtitle: label,
      meta: projectTitle || "Personal Task",
      actionLabel: "Start Focus",
      actionVariant: priority === "OVERDUE" ? "danger" : "primary",
      tab: "priority",
    };
  }

  // QUEUED
  return {
    id: task._id.toString(),
    category: "TASK_COMMIT",
    priority,
    title: task.title,
    subtitle: label,
    meta: projectTitle || "Personal Task",
    actionLabel: "Commit Task",
    actionVariant: variantForPriority(priority),
    tab: "priority",
  };
}

// ── REVIEWS TAB — proof submissions ────────────────────────────────────────
export function buildProofReviewItem(task: any) {
  const submittedAt = task.proofs?.length
    ? task.proofs[task.proofs.length - 1].createdAt
    : task.updatedAt;

  const { priority } = getDeadlineInfo(task.deadline, task.priority);
  const reviewPriority = priority === "OVERDUE" ? "OVERDUE" : "TODAY";

  return {
    id: task._id.toString(),
    category: "PROOF_REVIEW",
    priority: reviewPriority,
    title: `${task.assignedToUserId?.name || "Someone"} submitted proof`,
    subtitle: `${task.title} · ${timeAgo(submittedAt)}`,
    meta: task.projectId?.title || "Personal Task",
    actionLabel: "Review",
    actionVariant: reviewPriority === "OVERDUE" ? "danger" : "primary",
    tab: "reviews",
  };
}

// ── REVIEWS TAB — project approvals (admin) ────────────────────────────────
export function buildProjectApprovalItem(project: any) {
  return {
    id: project._id.toString(),
    category: "APPROVAL",
    priority: "HIGH",
    title: `${project.title} · Approval Needed`,
    subtitle: project.budget
      ? `Requested ${timeAgo(project.createdAt)} · $${project.budget.toLocaleString()}`
      : `Requested ${timeAgo(project.createdAt)}`,
    meta: project.createdByUserId?.name || "Unknown",
    actionLabel: "Approve",
    actionVariant: "secondary",
    tab: "reviews",
  };
}

// ── ORGANIZATION TAB — company health checks (admin) ───────────────────────
export async function buildOrganizationItems(
  companyId: mongoose.Types.ObjectId,
  Membership: any,
  Team: any,
  Project: any,
) {
  const items: any[] = [];

  const [activeMemberships, teams, teamlessProjects, pendingInvites] =
    await Promise.all([
      Membership.find({ companyId, status: "ACTIVE" })
        .select("userId departmentId")
        .lean(),
      Team.find({ companyId, status: "ACTIVE" }).select("memberIds").lean(),
      Project.find({
        companyId,
        isArchived: { $ne: true },
        $or: [{ teamIds: { $exists: false } }, { teamIds: { $size: 0 } }],
      })
        .select("title")
        .lean(),
      Membership.find({ companyId, status: "INVITED" })
        .select("createdAt")
        .sort({ createdAt: 1 })
        .lean(),
    ]);

  const teamedUserIds = new Set<string>();
  teams.forEach((t: any) =>
    (t.memberIds || []).forEach((id: any) => teamedUserIds.add(id.toString())),
  );
  const noTeamCount = activeMemberships.filter(
    (m: any) => !teamedUserIds.has(m.userId.toString()),
  ).length;

  if (noTeamCount > 0) {
    items.push({
      id: "org-no-team",
      category: "ORG_ISSUE",
      priority: "HIGH",
      title: `${noTeamCount} employee${noTeamCount === 1 ? "" : "s"} have no team assigned`,
      subtitle: "Unassigned since joining",
      meta: "Company-wide",
      actionLabel: "Assign",
      actionVariant: "primary",
      tab: "organization",
    });
  }

  const noDeptCount = activeMemberships.filter(
    (m: any) => !m.departmentId,
  ).length;
  if (noDeptCount > 0) {
    items.push({
      id: "org-no-dept",
      category: "ORG_ISSUE",
      priority: "MEDIUM",
      title: `${noDeptCount} employee${noDeptCount === 1 ? "" : "s"} have no department`,
      subtitle: "Cannot be grouped for reporting",
      meta: "Company-wide",
      actionLabel: "Assign",
      actionVariant: "secondary",
      tab: "organization",
    });
  }

  if (teamlessProjects.length > 0) {
    items.push({
      id: "org-no-team-project",
      category: "ORG_ISSUE",
      priority: "MEDIUM",
      title: `${teamlessProjects.length} project${teamlessProjects.length === 1 ? "" : "s"} have no team assigned`,
      subtitle: teamlessProjects
        .slice(0, 2)
        .map((p: any) => p.title)
        .join(" · "),
      meta: "Tasks cannot be delegated",
      actionLabel: "Assign Team",
      actionVariant: "secondary",
      tab: "organization",
    });
  }

  if (pendingInvites.length > 0) {
    const oldest = pendingInvites[0];
    items.push({
      id: "org-pending-invites",
      category: "ORG_ISSUE",
      priority: "LOW",
      title: `${pendingInvites.length} pending invitation${pendingInvites.length === 1 ? "" : "s"} not accepted`,
      subtitle: "Sent 5+ days ago",
      meta: `Oldest: ${timeAgo(oldest.createdAt)}`,
      actionLabel: "Resend",
      actionVariant: "ghost",
      tab: "organization",
    });
  }

  return items;
}
