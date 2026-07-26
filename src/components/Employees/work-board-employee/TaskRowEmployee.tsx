"use client";

import React from "react";
import {
  Clock3,
  Folder,
  GitBranch,
  Building2,
  Paperclip,
  Play,
  Pause,
  Send,
  CheckCircle2,
  Sparkles,
  CalendarClock,
  CalendarOff,
  CalendarCheck2,
  AlertTriangle,
  ClipboardList,
  Hourglass,
  PlayCircle,
  FileSearch,
  BadgeCheck,
} from "lucide-react";
import {
  EmployeeTask,
  getDepartmentColor,
  getPriorityStyle,
  STATUS_COLORS,
  STATUS_LABELS,
} from "./employee-task-data";

type Props = {
  task: EmployeeTask;
  role: string;
  onOpen: (taskId: string) => void;
};

function getStatusIcon(status: string, size = 16) {
  switch (status) {
    case "QUEUED":
      return <ClipboardList size={size} />;
    case "COMMITTED":
      return <Hourglass size={size} />;
    case "IN_FOCUS":
      return <PlayCircle size={size} />;
    case "PROOF_SUBMITTED":
      return <FileSearch size={size} />;
    case "VERIFIED":
      return <BadgeCheck size={size} />;
    default:
      return <ClipboardList size={size} />;
  }
}

/* ── deadline read off a real ISO date — identical logic family to the
   Admin/Manager boards so the three surfaces agree on what "overdue"
   means, even though the visual treatment here is its own. */
function getDeadlineMeta(deadline: string | undefined, isVerified: boolean) {
  if (!deadline)
    return {
      text: "No Deadline",
      color: "#5F5B55",
      icon: <CalendarOff size={12} />,
    };

  const due = new Date(deadline);
  const now = new Date();
  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOfDay(due) - startOfDay(now)) / 86400000);

  if (isVerified) {
    return {
      text: due.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      }),
      color: "#52C48A",
      icon: <CalendarCheck2 size={12} />,
    };
  }
  if (diffDays < 0)
    return {
      text: `Overdue ${Math.abs(diffDays)}d`,
      color: "#E86060",
      icon: <AlertTriangle size={12} />,
    };
  if (diffDays === 0)
    return {
      text: "Due Today",
      color: "#E8A030",
      icon: <CalendarClock size={12} />,
    };
  if (diffDays === 1)
    return {
      text: "Due Tomorrow",
      color: "#6DB2F8",
      icon: <CalendarClock size={12} />,
    };
  if (diffDays <= 7)
    return {
      text: `${diffDays} Days Left`,
      color: "#6DB2F8",
      icon: <CalendarClock size={12} />,
    };
  return {
    text: due.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    color: "#8A8780",
    icon: <CalendarClock size={12} />,
  };
}

/* ── chip-style attribution — a single line of pills instead of the
   Admin/Manager label-over-value blocks. Deliberately the plainest of
   the three, since an employee only needs "where does this live," not a
   management-grade breakdown. */
function AttributionChip({
  icon,
  value,
  color,
  fallback,
}: {
  icon: React.ReactNode;
  value?: string;
  color: string;
  fallback: string;
}) {
  const missing = !value;
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 h-[24px] rounded-full text-[11px] font-medium"
      style={{
        background: missing ? "rgba(138,135,128,0.10)" : `${color}16`,
        border: `1px solid ${missing ? "rgba(138,135,128,0.20)" : `${color}30`}`,
        color: missing ? "#6E6A63" : color,
        fontStyle: missing ? "italic" : "normal",
      }}
    >
      {icon}
      {value ?? fallback}
    </span>
  );
}

/* ── time meter — actual vs. expected minutes. This is the one thing an
   employee needs that neither the Admin nor Manager card shows: "am I
   running ahead of or behind my own estimate right now." */
function TimeMeter({
  expected,
  actual,
}: {
  expected?: number;
  actual?: number;
}) {
  if (!expected) return null;
  const ratio = actual ? Math.min(1.3, actual / expected) : 0;
  const pct = Math.round(ratio * 100);
  const over = actual !== undefined && actual > expected;
  const barColor = over ? "#E86060" : pct > 80 ? "#E8A030" : "#52C48A";

  const fmt = (m: number) => {
    const h = Math.floor(m / 60);
    const min = m % 60;
    return h > 0 ? `${h}h ${min}m` : `${min}m`;
  };

  return (
    <div className="mt-4 max-w-[320px]">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[10px] uppercase tracking-[0.06em] text-[#5F5B55] font-semibold">
          Time Logged
        </span>
        <span
          className="text-[11px] font-medium tabular-nums"
          style={{ color: over ? "#E86060" : "#C9C4BC" }}
        >
          {fmt(actual ?? 0)} / {fmt(expected)} est.
        </span>
      </div>
      <div className="h-[6px] rounded-full bg-[#2A2A27] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${Math.min(100, pct)}%`, background: barColor }}
        />
      </div>
    </div>
  );
}

function TaskRowEmployee({ task, onOpen }: Props) {
  const statusColor = STATUS_COLORS[task.status] ?? "#8A8780";
  const statusLabel = STATUS_LABELS[task.status] ?? task.status;
  const priority = getPriorityStyle(task.priority);
  const deptColor = getDepartmentColor(task.department);

  const isVerified = task.status === "VERIFIED";
  const deadline = getDeadlineMeta(task.deadline, isVerified);

  return (
    <div
      onClick={() => onOpen(task._id)}
      className="relative rounded-[20px] border cursor-pointer bg-[#1B1B19] border-[#2A2A27] hover:bg-[#201F1C] hover:border-[#3B3B36] transition-colors duration-200"
    >
      <div className="px-6 py-5">
        <div className="flex items-start gap-5 flex-wrap lg:flex-nowrap">
          {/* ── status icon chip — this board's signature device: a
             filled icon badge up front instead of a thin bar anywhere
             on the card, so it reads as "my task," not "a data row" ── */}
          <div
            className="w-[44px] h-[44px] rounded-[14px] flex items-center justify-center flex-shrink-0"
            style={{ background: `${statusColor}18`, color: statusColor }}
          >
            {getStatusIcon(task.status)}
          </div>

          {/* ── MIDDLE: everything about the task itself ── */}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <h3 className="text-[16.5px] font-bold tracking-[-0.015em] text-[#F5F3EF] truncate">
                {task.title}
              </h3>
              {task.aiRiskFlag && (
                <span
                  className="inline-flex items-center gap-1 px-2.5 h-[22px] rounded-[6px] text-[10px] font-semibold flex-shrink-0"
                  style={{
                    background: "rgba(232,160,48,0.12)",
                    border: "1px solid rgba(232,160,48,0.28)",
                    color: "#E8A030",
                  }}
                  title="Automatically flagged — this task may be at risk of missing its deadline."
                >
                  <Sparkles size={10} />
                  AI Flagged Risk
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              <span
                className="px-2.5 h-[21px] rounded-[6px] inline-flex items-center text-[10.5px] font-semibold"
                style={{ background: `${statusColor}18`, color: statusColor }}
              >
                {statusLabel}
              </span>
              <span
                className="px-2.5 h-[21px] rounded-[6px] inline-flex items-center text-[10.5px] font-semibold"
                style={{
                  background: `${priority.color}18`,
                  color: priority.color,
                }}
              >
                {priority.label}
              </span>
            </div>

            {task.description && (
              <p className="text-[12.5px] text-[#7A756E] mt-2.5 leading-relaxed truncate max-w-[520px]">
                {task.description}
              </p>
            )}

            {/* attribution — a plain row of pills, not label blocks */}
            <div className="flex flex-wrap items-center gap-1.5 mt-3">
              <AttributionChip
                icon={<Folder size={10} />}
                value={task.projectId?.title}
                color="#6DB2F8"
                fallback="No Project"
              />
              <AttributionChip
                icon={<GitBranch size={10} />}
                value={task.unit}
                color="#D4A85A"
                fallback="No Team"
              />
              <AttributionChip
                icon={<Building2 size={10} />}
                value={task.department}
                color={deptColor}
                fallback="No Department"
              />
              {task.proofType && (
                <AttributionChip
                  icon={<Paperclip size={10} />}
                  value={task.proofType}
                  color="#B99AE0"
                  fallback="No Proof"
                />
              )}
            </div>

            <TimeMeter
              expected={task.expectedMinutes}
              actual={task.actualMinutes}
            />
          </div>

          {/* ── RIGHT: deadline + the one action that matters right now ── */}
          <div className="flex flex-col items-end gap-2.5 shrink-0 w-full lg:w-[168px]">
            <span
              className="inline-flex items-center gap-1.5 px-3 h-[26px] rounded-[8px] text-[11px] font-semibold whitespace-nowrap"
              style={{
                background: `${deadline.color}16`,
                color: deadline.color,
              }}
            >
              {deadline.icon}
              {deadline.text}
            </span>

            {task.focusDuration && task.status === "IN_FOCUS" && (
              <span className="inline-flex items-center gap-1 px-2 h-[20px] rounded-[6px] border border-[#2A2A27] bg-[#201F1C] text-[10px] font-medium text-[#C9C4BC]">
                <Clock3 size={9} />
                {task.focusDuration}
              </span>
            )}

            <ActionButton
              status={task.status}
              onClick={(e) => {
                e.stopPropagation();
                onOpen(task._id);
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── the primary action, entirely driven by status. No dropdown menu on
   this card at all — deliberately simpler than Admin/Manager, since an
   employee only ever acts on their own task, never edits, reassigns, or
   archives someone else's. */
function ActionButton({
  status,
  onClick,
}: {
  status: string;
  onClick: (e: React.MouseEvent) => void;
}) {
  const map: Record<
    string,
    { label: string; icon: React.ReactNode; filled: boolean; color: string }
  > = {
    QUEUED: {
      label: "Accept Task",
      icon: <CheckCircle2 size={13} />,
      filled: false,
      color: "#8A8780",
    },
    COMMITTED: {
      label: "Start Focus",
      icon: <Play size={13} />,
      filled: true,
      color: "#E8A030",
    },
    IN_FOCUS: {
      label: "Pause Focus",
      icon: <Pause size={13} />,
      filled: true,
      color: "#E8A030",
    },
    PROOF_SUBMITTED: {
      label: "Awaiting Review",
      icon: <Send size={13} />,
      filled: false,
      color: "#E8884A",
    },
    VERIFIED: {
      label: "View Feedback",
      icon: <CheckCircle2 size={13} />,
      filled: false,
      color: "#52C48A",
    },
  };
  const cfg = map[status] ?? {
    label: "View Details",
    icon: <CheckCircle2 size={13} />,
    filled: false,
    color: "#8A8780",
  };
  const disabled = status === "PROOF_SUBMITTED";

  return (
    <button
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 h-[34px] rounded-[10px] text-[11.5px] font-semibold whitespace-nowrap transition-colors duration-150"
      style={
        cfg.filled
          ? {
              background: cfg.color,
              color: "#1B1B19",
              border: `1px solid ${cfg.color}`,
            }
          : {
              background: `${cfg.color}14`,
              borderColor: `${cfg.color}33`,
              color: cfg.color,
              border: "1px solid",
              cursor: disabled ? "default" : "pointer",
            }
      }
    >
      {cfg.icon}
      {cfg.label}
    </button>
  );
}

export default TaskRowEmployee;
