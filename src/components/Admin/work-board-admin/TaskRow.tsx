"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Timer,
  BadgeCheck,
  XCircle,
  Archive,
  Ban,
  ClipboardList,
  PlayCircle,
  PauseCircle,
  FileSearch,
  Hourglass,
  GitBranch,
  Folder,
  Paperclip,
  Eye,
  Pencil,
  UserCog,
  MoreHorizontal,
  Code2,
  Palette,
  Megaphone,
  TrendingUp,
  BadgeDollarSign,
  HeartHandshake,
  Cog,
  ShieldCheck,
  Building2,
  Flame,
  CalendarClock,
  CalendarOff,
  CalendarCheck2,
  AlertTriangle,
} from "lucide-react";
import {
  TASK_STATUS_COLORS,
  TASK_STATUS_LABELS,
  TASK_PRIORITY_COLORS,
  TASK_PRIORITY_LABELS,
  TaskPriorityKey,
  getDepartmentColor,
} from "../../../lib/task-status";
import type { WorkBoardTask } from "./work-board-dummy-data";

type Props = {
  task: WorkBoardTask;
  onOpen: (taskId: string) => void;
  role: string;
};

// Statuses where a live/paused timer and a progress ring still make sense.
// Terminal statuses show a settled line of text + a full ring with a
// status icon instead — an "approved" task showing "100%" reads as a bug.
const TERMINAL_STATUSES = new Set(["VERIFIED", "REJECTED", "CLOSED"]);

const AVATAR_PALETTE = ["#9EC4F2", "#D3A566", "#B99AE0", "#6FA383", "#CE7253"];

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
    case "PAUSED":
      return <PauseCircle size={size} />;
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

// Same department vocabulary as the Admin Project page, kept local since
// JSX can't live in the shared .ts token file.
function getDepartmentIcon(name?: string) {
  const n = name?.toLowerCase() || "";
  if (n.includes("engineering")) return <Code2 size={12} />;
  if (n.includes("design") || n.includes("product"))
    return <Palette size={12} />;
  if (n.includes("marketing")) return <Megaphone size={12} />;
  if (n.includes("sales")) return <TrendingUp size={12} />;
  if (n.includes("finance")) return <BadgeDollarSign size={12} />;
  if (n.includes("hr")) return <HeartHandshake size={12} />;
  if (n.includes("operations")) return <Cog size={12} />;
  if (n.includes("legal")) return <ShieldCheck size={12} />;
  return <Building2 size={12} />;
}

/* ── deadline read — turns the free-text dueLabel into one clear, muted
   signal instead of making the admin parse a sentence. Categories are
   read off the label itself since the dummy data is text, not a real
   date, but the component is written so a real Date could drive it the
   same way later without changing the visual language. */
function getDeadlineMeta(dueLabel: string, isTerminal: boolean) {
  const d = dueLabel.toLowerCase();

  if (isTerminal || d.includes("completed") || d.includes("archived")) {
    return {
      text: dueLabel,
      color: "#6FA383",
      icon: <CalendarCheck2 size={12} />,
    };
  }
  if (d.includes("overdue")) {
    return {
      text: "Overdue",
      color: "#C97B76",
      icon: <AlertTriangle size={12} />,
    };
  }
  if (d.includes("no deadline")) {
    return {
      text: "No Deadline",
      color: "#56534D",
      icon: <CalendarOff size={12} />,
    };
  }
  if (d.includes("today")) {
    return {
      text: "Due Today",
      color: "#D3A566",
      icon: <CalendarClock size={12} />,
    };
  }
  if (d.includes("tomorrow")) {
    return {
      text: "Due Tomorrow",
      color: "#9EC4F2",
      icon: <CalendarClock size={12} />,
    };
  }
  if (d.includes("needs revision") || d.includes("feedback")) {
    return {
      text: dueLabel,
      color: "#A85850",
      icon: <AlertTriangle size={12} />,
    };
  }
  // future / low-urgency labels: "Friday", "Next sprint", "Next week"...
  return {
    text: dueLabel,
    color: "#8A8780",
    icon: <CalendarClock size={12} />,
  };
}

function terminalSummary(task: WorkBoardTask) {
  if (task.status === "VERIFIED") return task.verifiedAgo ?? "Approved";
  return task.lastActivity;
}

/* ── radial (360°) progress ring ────────────────────────────────────── */
function ProgressRing({
  value,
  color,
  size = 56,
  strokeWidth = 5,
  centerIcon,
}: {
  value: number;
  color: string;
  size?: number;
  strokeWidth?: number;
  centerIcon?: React.ReactNode;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, value));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative flex items-center justify-center flex-shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#26241F"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.5s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {centerIcon ?? (
          <span className="text-[12.5px] font-bold text-[#EDEBE6] tabular-nums">
            {clamped}%
          </span>
        )}
      </div>
    </div>
  );
}

/* ── attribution field — Project / Team / Department, each explicitly
   labeled so there's never a guess about what a value refers to. Missing
   values render as a plain, unmistakable "No Project" / "No Team" /
   "No Department" rather than being left blank. */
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
          background: missing ? "rgba(138,135,128,0.10)" : `${color}16`,
          color: missing ? "#56534D" : color,
        }}
      >
        {icon}
      </span>
      <div className="min-w-0 leading-tight">
        <p className="text-[9px] uppercase tracking-[0.06em] text-[#56534D] font-semibold">
          {label}
        </p>
        <p
          className="text-[11.5px] font-medium truncate max-w-[150px]"
          style={{
            color: missing ? "#6B6560" : "#C2BDB6",
            fontStyle: missing ? "italic" : "normal",
          }}
        >
          {value ?? `No ${label}`}
        </p>
      </div>
    </div>
  );
}

/* ── card menu — self-contained, opens directly below the trigger, closes
   on outside click. Muted icon colors that only warm up on hover, and a
   clearly separated "danger" action at the bottom. */
function CardMenu({
  onView,
  onEdit,
  onReassign,
  onArchive,
}: {
  onView: () => void;
  onEdit?: () => void;
  onReassign?: () => void;
  onArchive?: () => void;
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
    { icon: <Pencil size={13} />, label: "Edit Task", onClick: onEdit },
    { icon: <UserCog size={13} />, label: "Reassign", onClick: onReassign },
    {
      icon: <Archive size={13} />,
      label: "Archive",
      onClick: onArchive,
      danger: true,
    },
  ];

  return (
    <div ref={ref} className="relative" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-[28px] h-[28px] rounded-[8px] flex items-center justify-center transition-colors duration-150 flex-shrink-0"
        style={{
          background: open ? "rgba(158,196,242,0.12)" : "#201E1D",
          border: `1px solid ${open ? "rgba(158,196,242,0.30)" : "#2C2C2B"}`,
          color: open ? "#9EC4F2" : "#8A8780",
        }}
      >
        <MoreHorizontal size={14} />
      </button>

      {open && (
        <div
          className="absolute right-0 top-[calc(100%+8px)] w-[176px] rounded-[12px] border border-[#2C2C2B] bg-[#201E1D] py-1.5 z-20"
          style={{ boxShadow: "0 8px 24px rgba(0,0,0,0.35)" }}
        >
          {items.map((item, i) => (
            <React.Fragment key={item.label}>
              {item.danger && (
                <div className="h-[1px] bg-[#2C2C2B] my-1.5 mx-2" />
              )}
              <button
                onClick={() => {
                  item.onClick?.();
                  setOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 h-[34px] text-[12px] font-medium transition-colors duration-150"
                style={{ color: item.danger ? "#C97B76" : "#C2BDB6" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = item.danger
                    ? "rgba(201,123,118,0.08)"
                    : "rgba(158,196,242,0.06)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
              >
                <span style={{ color: item.danger ? "#C97B76" : "#7A756E" }}>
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

function TaskRow({ task, onOpen }: Props) {
  const [hovered, setHovered] = useState(false);

  const statusColor = TASK_STATUS_COLORS[task.status] ?? "#8A8780";
  const statusLabel = TASK_STATUS_LABELS[task.status] ?? task.status;

  const priorityKey = (task.priority as TaskPriorityKey) ?? "MEDIUM";
  const priorityColor =
    TASK_PRIORITY_COLORS[priorityKey] ?? TASK_PRIORITY_COLORS.MEDIUM;
  const priorityLabel = TASK_PRIORITY_LABELS[priorityKey] ?? task.priority;

  const deptColor = getDepartmentColor(task.departmentName);
  const isTerminal = TERMINAL_STATUSES.has(task.status);
  const isUrgent = priorityKey === "URGENT" && !isTerminal;
  const ac = avatarColor(task.assignedTo);
  const deadline = getDeadlineMeta(task.dueLabel, isTerminal);

  return (
    <div
      onClick={() => onOpen(task.id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative rounded-[20px] border cursor-pointer transition-colors duration-200"
      style={{
        background: hovered ? "#201E1D" : "#1C1A19",
        borderColor: hovered ? "#3A3A39" : "#2C2C2B",
      }}
    >
      {/* decorative layer only — clipped to the card's rounded corners so
         the top accent + watermark never escape, while the card itself
         stays free of overflow-hidden (needed so the dropdown menu below
         can render outside the card's bounds without being cut off) */}
      <div className="absolute inset-0 rounded-[20px] overflow-hidden pointer-events-none">
        <div
          className="h-[4px] w-full"
          style={{ background: statusColor, opacity: 0.9 }}
        />
        {isTerminal && (
          <span
            className="absolute -right-3 -top-2"
            style={{ color: statusColor, opacity: 0.05 }}
          >
            {getStatusIcon(task.status, 84)}
          </span>
        )}
      </div>

      <div className="relative px-7 py-6">
        <div className="flex items-start gap-6 flex-wrap lg:flex-nowrap">
          {/* ── LEFT: attribution, title, badges, description ── */}
          <div className="min-w-0 flex-1">
            {/* attribution strip — explicit Project / Team / Department,
               each labeled, each falling back to a clear "No X" state */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-4">
              <AttributionField
                icon={<Folder size={11} />}
                label="Project"
                value={task.projectName}
                color="#9EC4F2"
              />
              <AttributionField
                icon={<GitBranch size={11} />}
                label="Team"
                value={task.teamName}
                color="#D3A566"
              />
              <AttributionField
                icon={getDepartmentIcon(task.departmentName)}
                label="Department"
                value={task.departmentName}
                color={deptColor}
              />
            </div>

            {/* title — the actual unit of work, unmistakably the largest,
               boldest text in the card */}
            <div className="flex items-center gap-2 min-w-0 flex-wrap">
              <h3 className="text-[17px] font-bold tracking-[-0.015em] text-[#F4F2EE] truncate">
                {task.title}
              </h3>
              {isUrgent && (
                <Flame
                  size={13}
                  style={{ color: priorityColor }}
                  className="flex-shrink-0"
                />
              )}
            </div>

            {/* status + priority badges sit under the title */}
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
                  background: `${priorityColor}18`,
                  color: priorityColor,
                }}
              >
                {priorityLabel}
              </span>
            </div>

            <p className="text-[12.5px] text-[#7A756E] mt-3 leading-relaxed truncate max-w-[540px]">
              {task.description}
            </p>

            {task.proofType && (
              <div className="flex flex-wrap items-center gap-1.5 mt-3">
                <span
                  className="inline-flex items-center gap-1 px-2.5 h-[21px] rounded-[6px] text-[10.5px] font-medium"
                  style={{
                    background: "rgba(185,154,224,0.12)",
                    border: "1px solid rgba(185,154,224,0.28)",
                    color: "#B99AE0",
                  }}
                >
                  <Paperclip size={10} />
                  {task.proofType}
                </span>
              </div>
            )}
          </div>

          {/* ── RIGHT: deadline, then progress ring, then duration ── */}
          <div className="flex flex-col items-center gap-3 shrink-0 lg:pl-6 lg:border-l lg:border-[#2C2C2B]">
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

            <ProgressRing
              value={task.progress}
              color={statusColor}
              centerIcon={
                isTerminal ? (
                  <span style={{ color: statusColor }}>
                    {getStatusIcon(task.status, 20)}
                  </span>
                ) : undefined
              }
            />

            {task.focusDuration ? (
              <span className="inline-flex items-center gap-1 px-2 h-[19px] rounded-[6px] border border-[#2C2C2B] bg-[#201E1D] text-[10px] font-medium text-[#C2BDB6]">
                <Timer size={9} />
                {task.focusDuration}
              </span>
            ) : (
              <span className="text-[10px] text-[#56534D] whitespace-nowrap">
                {task.expectedTime} est.
              </span>
            )}
          </div>
        </div>

        <div className="h-[1px] bg-[#2C2C2B] my-4" />

        {/* ── FOOTER: assignee, activity, action, menu ── */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-[30px] h-[30px] rounded-full flex items-center justify-center text-[11px] font-semibold text-[#161513] flex-shrink-0"
              style={{ background: ac }}
              title={task.assignedTo}
            >
              {getInitials(task.assignedTo)}
            </div>
            <p className="text-[12px] text-[#8A8780] truncate">
              <span className="text-[#C2BDB6] font-medium">
                {task.assignedTo}
              </span>{" "}
              <span className="text-[#56534D]">· {task.lastActivity}</span>
            </p>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpen(task.id);
              }}
              className="inline-flex items-center px-3.5 h-[30px] rounded-[9px] border text-[11.5px] font-semibold whitespace-nowrap transition-colors duration-150"
              style={{
                background: `${statusColor}14`,
                borderColor: `${statusColor}33`,
                color: statusColor,
              }}
            >
              {task.actionLabel}
            </button>

            <CardMenu onView={() => onOpen(task.id)} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default TaskRow;
