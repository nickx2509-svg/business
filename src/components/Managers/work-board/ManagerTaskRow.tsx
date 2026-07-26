"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Clock3,
  Timer,
  MoreHorizontal,
  Folder,
  GitBranch,
  Eye,
  MessageCircle,
  UserCog,
  Flag,
  CalendarClock,
  CalendarOff,
  CalendarCheck2,
  AlertTriangle,
  ClipboardList,
  Hourglass,
  PlayCircle,
  FileSearch,
  Ban,
  BadgeCheck,
  XCircle,
  Archive,
} from "lucide-react";
import {
  STATUS_COLORS,
  STATUS_LABELS,
  getPriorityStyle,
} from "./manager-task-data";
import { ManagerTask } from "./manager-task-data";

type Props = {
  task: ManagerTask;
  role: string;
  onOpen: (taskId: string) => void;
};

const TERMINAL_STATUSES = new Set(["VERIFIED", "REJECTED", "CLOSED"]);

const AVATAR_PALETTE = ["#6DB2F8", "#D4A85A", "#9B80E8", "#52C48A", "#E8884A"];

function avatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getStatusIcon(status: string, size = 12) {
  switch (status) {
    case "QUEUED":
      return <ClipboardList size={size} />;
    case "COMMITTED":
      return <Hourglass size={size} />;
    case "IN_FOCUS":
      return <PlayCircle size={size} />;
    case "PROOF_SUBMITTED":
      return <FileSearch size={size} />;
    case "BLOCKED":
      return <Ban size={size} />;
    case "VERIFIED":
      return <BadgeCheck size={size} />;
    case "REJECTED":
      return <XCircle size={size} />;
    case "CLOSED":
      return <Archive size={size} />;
    default:
      return <ClipboardList size={size} />;
  }
}

/* ── deadline read off a real ISO date. Works whether the date is past,
   today, tomorrow, this week, or further out — ready for a live API
   without needing a pre-formatted label. */
function getDeadlineMeta(deadline: string | undefined, isTerminal: boolean) {
  if (!deadline) {
    return {
      text: "No Deadline",
      color: "#5F5B55",
      icon: <CalendarOff size={12} />,
    };
  }

  const due = new Date(deadline);
  const now = new Date();
  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOfDay(due) - startOfDay(now)) / 86400000);

  if (isTerminal) {
    return {
      text: due.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      color: "#52C48A",
      icon: <CalendarCheck2 size={12} />,
    };
  }
  if (diffDays < 0) {
    return {
      text: `Overdue ${Math.abs(diffDays)}d`,
      color: "#E86060",
      icon: <AlertTriangle size={12} />,
    };
  }
  if (diffDays === 0) {
    return {
      text: "Due Today",
      color: "#E8A030",
      icon: <CalendarClock size={12} />,
    };
  }
  if (diffDays === 1) {
    return {
      text: "Due Tomorrow",
      color: "#6DB2F8",
      icon: <CalendarClock size={12} />,
    };
  }
  if (diffDays <= 7) {
    return {
      text: `${diffDays} Days Left`,
      color: "#6DB2F8",
      icon: <CalendarClock size={12} />,
    };
  }
  return {
    text: due.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    color: "#8A8780",
    icon: <CalendarClock size={12} />,
  };
}

/* ── attribution field — Project / Unit, each explicitly labeled with a
   clear fallback rather than rendering blank. */
function AttributionField({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string;
  color: string;
}) {
  const missing = !value;
  return (
    <div className="flex items-center gap-1.5 min-w-0">
      <span
        className="w-[20px] h-[20px] rounded-[6px] flex items-center justify-center flex-shrink-0"
        style={{
          background: missing ? "rgba(138,135,128,0.10)" : `${color}18`,
          color: missing ? "#5F5B55" : color,
        }}
      >
        {icon}
      </span>
      <div className="min-w-0 leading-tight">
        <p className="text-[9px] uppercase tracking-[0.06em] text-[#5F5B55] font-semibold">
          {label}
        </p>
        <p
          className="text-[11.5px] font-medium truncate max-w-[150px]"
          style={{
            color: missing ? "#6E6A63" : "#C9C4BC",
            fontStyle: missing ? "italic" : "normal",
          }}
        >
          {value ?? `No ${label}`}
        </p>
      </div>
    </div>
  );
}

/* ── card menu — opens directly under the trigger, closes on outside
   click. Manager-relevant actions instead of the Admin set. */
function ManagerCardMenu({
  onView,
  onMessage,
  onReassign,
  onEscalate,
}: {
  onView: () => void;
  onMessage?: () => void;
  onReassign?: () => void;
  onEscalate?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const items: {
    icon: React.ReactNode;
    label: string;
    onClick?: () => void;
    danger?: boolean;
  }[] = [
    { icon: <Eye size={13} />, label: "View Details", onClick: onView },
    {
      icon: <MessageCircle size={13} />,
      label: "Message Assignee",
      onClick: onMessage,
    },
    { icon: <UserCog size={13} />, label: "Reassign", onClick: onReassign },
    {
      icon: <Flag size={13} />,
      label: "Escalate to Admin",
      onClick: onEscalate,
      danger: true,
    },
  ];

  return (
    <div ref={ref} className="relative" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-[36px] h-[36px] rounded-[12px] flex items-center justify-center transition-colors duration-150 flex-shrink-0"
        style={{
          background: open ? "rgba(155,128,232,0.12)" : "#252522",
          border: `1px solid ${open ? "rgba(155,128,232,0.30)" : "#343431"}`,
          color: open ? "#9B80E8" : "#8A847D",
        }}
      >
        <MoreHorizontal size={15} />
      </button>

      {open && (
        <div
          className="absolute right-0 top-[calc(100%+8px)] w-[188px] rounded-[12px] border border-[#343431] bg-[#20201D] py-1.5 z-20"
          style={{ boxShadow: "0 8px 24px rgba(0,0,0,0.35)" }}
        >
          {items.map((item) => (
            <React.Fragment key={item.label}>
              {item.danger && (
                <div className="h-[1px] bg-[#343431] my-1.5 mx-2" />
              )}
              <button
                onClick={() => {
                  item.onClick?.();
                  setOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 h-[34px] text-[12px] font-medium transition-colors duration-150"
                style={{ color: item.danger ? "#E86060" : "#C9C4BC" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = item.danger
                    ? "rgba(232,96,96,0.08)"
                    : "rgba(155,128,232,0.06)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
              >
                <span style={{ color: item.danger ? "#E86060" : "#8A847D" }}>
                  {item.icon}
                </span>
                {item.label}
              </button>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
}

function ManagerTaskRow({ task, onOpen }: Props) {
  const [hovered, setHovered] = useState(false);

  const statusColor = STATUS_COLORS[task.status] ?? "#8A8780";
  const statusLabel = STATUS_LABELS[task.status] ?? task.status;
  const priority = getPriorityStyle(task.priority);

  const isTerminal = TERMINAL_STATUSES.has(task.status);
  const needsReview = task.status === "PROOF_SUBMITTED";
  const deadline = getDeadlineMeta(task.deadline, isTerminal);
  const progress = Math.min(100, Math.max(0, task.completionPercentage ?? 0));
  const hours = Math.round((task.expectedMinutes || 0) / 60);
  const assigneeName = task.assignedToUserId?.name;
  const ac = avatarColor(assigneeName || "?");

  return (
    <div
      onClick={() => onOpen(task._id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative rounded-[20px] border cursor-pointer transition-colors duration-200"
      style={{
        background: hovered ? "#201F1C" : "#1B1B19",
        borderColor: hovered ? "#3B3B36" : "#2A2A27",
      }}
    >
      {/* left accent bar — this is the Manager board's signature device,
         distinct from the Admin board's top bar, so the two surfaces are
         instantly told apart at a glance while staying one visual family */}
      <div className="absolute inset-y-0 left-0 w-[4px] rounded-l-[20px] overflow-hidden pointer-events-none">
        <div
          className="h-full w-full"
          style={{ background: statusColor, opacity: 0.9 }}
        />
      </div>

      {isTerminal && (
        <div className="absolute inset-0 rounded-[20px] overflow-hidden pointer-events-none">
          <span
            className="absolute -right-3 -top-2"
            style={{ color: statusColor, opacity: 0.05 }}
          >
            {getStatusIcon(task.status, 84)}
          </span>
        </div>
      )}

      <div className="relative pl-8 pr-7 py-6">
        <div className="flex items-start gap-6 flex-wrap lg:flex-nowrap">
          {/* ── LEFT: attribution, title, badges ── */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-4">
              <AttributionField
                icon={<Folder size={11} />}
                label="Project"
                value={task.projectId?.title}
                color="#6DB2F8"
              />
              <AttributionField
                icon={<GitBranch size={11} />}
                label="Unit"
                value={task.unit}
                color="#D4A85A"
              />
            </div>

            <h3 className="text-[17px] font-bold tracking-[-0.015em] text-[#F5F3EF] truncate">
              {task.title}
            </h3>

            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              <span
                className="px-2.5 h-[21px] rounded-[6px] inline-flex items-center gap-1.5 text-[10.5px] font-semibold"
                style={{ background: `${statusColor}18`, color: statusColor }}
              >
                {getStatusIcon(task.status, 10)}
                {statusLabel}
              </span>
              <span
                className="px-2.5 h-[21px] rounded-[6px] inline-flex items-center text-[10.5px] font-semibold tracking-[0.02em]"
                style={{
                  background: `${priority.color}18`,
                  color: priority.color,
                }}
              >
                {priority.label}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 h-[21px] rounded-[6px] text-[10.5px] font-medium bg-[rgba(155,128,232,0.10)] border border-[rgba(155,128,232,0.20)] text-[#C5B0FF]">
                <Timer size={9} />
                {hours}h estimated
              </span>
            </div>

            {/* progress — a linear bar here (vs. the Admin board's ring),
               deliberately different so the two boards never feel like
               the same screen reskinned */}
            <div className="mt-4 max-w-[360px]">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] uppercase tracking-[0.06em] text-[#5F5B55] font-semibold">
                  Progress
                </span>
                <span className="text-[11px] text-[#C9C4BC] font-medium tabular-nums">
                  {progress}%
                </span>
              </div>
              <div className="h-[7px] rounded-full bg-[#2A2A27] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${progress}%`, background: statusColor }}
                />
              </div>
            </div>
          </div>

          {/* ── RIGHT: deadline + assignee ── */}
          <div className="flex flex-col items-end gap-3 shrink-0 lg:pl-6 lg:border-l lg:border-[#2A2A27]">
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

            <div className="flex items-center gap-2.5">
              <div className="text-right leading-tight">
                <p
                  className="text-[11.5px] font-medium truncate max-w-[120px]"
                  style={{
                    color: assigneeName ? "#C9C4BC" : "#6E6A63",
                    fontStyle: assigneeName ? "normal" : "italic",
                  }}
                >
                  {assigneeName ?? "Unassigned"}
                </p>
                <p className="text-[9px] uppercase tracking-[0.05em] text-[#5F5B55] font-semibold">
                  Assignee
                </p>
              </div>
              <div
                className="w-[32px] h-[32px] rounded-full flex items-center justify-center text-[11px] font-semibold text-[#161513] flex-shrink-0"
                style={{ background: ac }}
              >
                {assigneeName ? getInitials(assigneeName) : "—"}
              </div>
            </div>
          </div>
        </div>

        <div className="h-[1px] bg-[#2A2A27] my-4" />

        {/* ── FOOTER: due-date raw text, action, menu ── */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 text-[#6E6A63]">
            <Clock3 size={12} />
            <span className="text-[11.5px] font-medium">
              {task.deadline
                ? new Date(task.deadline).toLocaleDateString()
                : "No deadline set"}
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpen(task._id);
              }}
              className="inline-flex items-center px-4 h-[32px] rounded-[9px] text-[11.5px] font-semibold whitespace-nowrap transition-colors duration-150"
              style={
                needsReview
                  ? {
                      background: "#E8884A",
                      color: "#1B1B19",
                      border: "1px solid #E8884A",
                    }
                  : {
                      background: `${statusColor}14`,
                      borderColor: `${statusColor}33`,
                      color: statusColor,
                      border: "1px solid",
                    }
              }
            >
              {needsReview ? "Review Submission" : "View Details"}
            </button>

            <ManagerCardMenu onView={() => onOpen(task._id)} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default ManagerTaskRow;
