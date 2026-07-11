"use client";

import React from "react";
import {
  Layers,
  Users2,
  ListChecks,
  CheckCircle2,
  Hourglass,
  AlertTriangle,
  Flag,
  CalendarDays,
  UserRound,
  Target,
  Clock,
  GitBranch,
  Building2,
  CalendarPlus,
  Tag,
  Activity,
  TrendingUp,
} from "lucide-react";

/* ─────────────────────────────────────────────────────────
   PALETTE — UNCHANGED. Flat, calm, muted. No shadows, no gradients, no 3D.
───────────────────────────────────────────────────────── */

interface TeamRef {
  name: string;
}

interface Manager {
  id: string;
  name: string;
}

interface MyWork {
  totalTasks: number;
  completedTasks: number;
  activeTasks: number;
  overdueTasks: number;
}

interface FocusTask {
  title: string;
}

interface Member {
  name: string;
  role: string;
}

export interface Project {
  id: string;
  title: string;
  myRole: string;
  description: string;
  status: string;
  priority: string;
  progress: number;
  deadline: string | null;
  team: TeamRef[];
  manager: Manager;
  myWork: MyWork;
  currentFocusTask: FocusTask | null;
  members: Member[];
  updatedAt: string;
  createdAt: string;
  tags: string[];
  department?: string;
}

interface Props {
  project?: Project;
  onClick?: () => void;
}

/* ── dummy data — unchanged ── */
export const dummyProjects: Project[] = [
  {
    id: "project_1",
    title: "Workforce OS",
    myRole: "Backend Engineer",
    description:
      "Build the next generation workforce operating system for modern businesses.",
    status: "ACTIVE",
    priority: "HIGH",
    progress: 74,
    deadline: "2026-08-18",
    team: [{ name: "Backend team" }, { name: "Frontend team" }],
    tags: ["Internal", "Q3 Priority", "Platform"],
    manager: { id: "user_1", name: "Sarah Johnson" },
    myWork: {
      totalTasks: 14,
      completedTasks: 9,
      activeTasks: 3,
      overdueTasks: 2,
    },
    currentFocusTask: { title: "Build Floating Focus Widget" },
    members: [
      { name: "Sarah Johnson", role: "Engineering Manager" },
      { name: "Alex Carter", role: "Frontend Engineer" },
      { name: "Emily Brown", role: "UI Designer" },
      { name: "David Wilson", role: "QA Engineer" },
      { name: "James Miller", role: "Frontend Engineer" },
      { name: "Sophia Lee", role: "UX Designer" },
    ],
    updatedAt: "2026-07-06T10:00:00.000Z",
    createdAt: "2026-02-15T09:00:00.000Z",
  },
  {
    id: "project_2",
    title: "Business Analytics Dashboard",
    myRole: "Backend Engineer",
    description:
      "Create executive dashboards with live company insights and KPI reporting.",
    status: "ACTIVE",
    priority: "MEDIUM",
    progress: 52,
    deadline: "2026-09-04",
    team: [{ name: "Backend team" }, { name: "Frontend team" }],
    tags: ["Executive", "Reporting"],
    manager: { id: "user_8", name: "Michael Chen" },
    myWork: {
      totalTasks: 9,
      completedTasks: 4,
      activeTasks: 2,
      overdueTasks: 0,
    },
    currentFocusTask: null,
    members: [
      { name: "Michael Chen", role: "Engineering Manager" },
      { name: "Daniel Kim", role: "Backend Engineer" },
      { name: "Olivia Smith", role: "Data Engineer" },
      { name: "Lucas Brown", role: "QA Engineer" },
      { name: "Emma Davis", role: "Backend Engineer" },
    ],
    updatedAt: "2026-07-07T14:30:00.000Z",
    createdAt: "2026-03-02T09:00:00.000Z",
  },
  {
    id: "project_3",
    title: "Mobile Employee App",
    myRole: "Backend Engineer",
    description:
      "Develop a cross-platform mobile experience for employees and managers.",
    status: "PAUSED",
    priority: "LOW",
    progress: 31,
    deadline: "2026-10-12",
    team: [{ name: "Backend team" }, { name: "Frontend team" }],
    tags: [],
    manager: { id: "user_12", name: "Emma Wilson" },
    myWork: {
      totalTasks: 6,
      completedTasks: 5,
      activeTasks: 0,
      overdueTasks: 0,
    },
    currentFocusTask: null,
    members: [
      { name: "Emma Wilson", role: "Mobile Lead" },
      { name: "Ryan Cooper", role: "Flutter Developer" },
      { name: "Grace Hall", role: "Product Designer" },
      { name: "Henry Adams", role: "QA Engineer" },
    ],
    updatedAt: "3 days ago",
    createdAt: "2026-04-21T09:00:00.000Z",
  },
];

/* ── status → flat muted tone (UNCHANGED) ── */
function getStatusConfig(status: string) {
  switch (status?.toUpperCase()) {
    case "ACTIVE":
      return { bg: "rgba(111,163,131,0.12)", text: "#6FA383", label: "Active" };
    case "PAUSED":
      return { bg: "rgba(211,165,102,0.12)", text: "#D3A566", label: "Paused" };
    case "COMPLETED":
      return {
        bg: "rgba(158,196,242,0.12)",
        text: "#9EC4F2",
        label: "Completed",
      };
    default:
      return { bg: "rgba(138,135,128,0.12)", text: "#8A8780", label: status };
  }
}

function getPriorityConfig(priority: string) {
  switch (priority?.toUpperCase()) {
    case "HIGH":
      return { color: "#CE7253", label: "High" };
    case "MEDIUM":
      return { color: "#D3A566", label: "Medium" };
    case "LOW":
      return { color: "#6FA383", label: "Low" };
    default:
      return { color: "#8A8780", label: priority };
  }
}

function progressColor(v: number) {
  if (v === 0) return "#8A8780";
  if (v >= 75) return "#6FA383";
  if (v >= 50) return "#D3A566";
  return "#CE7253";
}

function getProgressStatus(progress: number) {
  if (progress === 0) return { text: "Not Started", color: "#8A8780" };
  if (progress < 50) return { text: "Needs Attention", color: "#CE7253" };
  if (progress < 75) return { text: "On Track", color: "#D3A566" };
  return { text: "Excellent Progress", color: "#6FA383" };
}

function getInitials(name?: string) {
  if (!name) return "--";
  return name
    .trim()
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/* ── manual day-month-year formatter (UNCHANGED) ── */
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatDate(date?: string | null) {
  if (!date) return "--";
  const d = new Date(date);
  if (isNaN(d.getTime())) return date; // e.g. "3 days ago" — show as-is
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

function getDeadlineLabel(date?: string | null) {
  if (!date) return { text: "No deadline", color: "#56534D" };
  const diffDays = Math.ceil(
    (new Date(date).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  );
  if (diffDays < 0)
    return { text: `Overdue by ${Math.abs(diffDays)}d`, color: "#CE7253" };
  if (diffDays === 0) return { text: "Due today", color: "#D3A566" };
  if (diffDays <= 14) return { text: `Due in ${diffDays}d`, color: "#D3A566" };
  return { text: `Due in ${diffDays}d`, color: "#8A8780" };
}

const AVATAR_TONES = ["#9EC4F2", "#CE7253", "#6FA383", "#8A8780"];

function MetricChip({
  icon,
  value,
  label,
  color,
}: {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  color: string;
}) {
  return (
    <div
      className="flex-1 min-w-[92px] flex flex-col gap-1.5 px-3.5 py-2.5 rounded-[10px] transition-colors duration-150"
      style={{ background: "#201E1D", border: "1px solid #2C2C2B" }}
    >
      <span style={{ color }}>{icon}</span>
      <div>
        <p className="text-[19px] font-bold leading-none text-[#EDEBE6] tracking-[-0.01em]">
          {value}
        </p>
        <p className="text-[10px] text-[#56534D] mt-1 uppercase tracking-[0.07em] font-semibold">
          {label}
        </p>
      </div>
    </div>
  );
}

function CircularProgress({ value, color }: { value: number; color: string }) {
  const radius = 34;
  const stroke = 6;
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative w-[82px] h-[82px] shrink-0">
      <svg width="82" height="82" className="-rotate-90">
        <circle
          cx="41"
          cy="41"
          r={normalizedRadius}
          fill="transparent"
          stroke="#2C2C2B"
          strokeWidth={stroke}
        />
        <circle
          cx="41"
          cy="41"
          r={normalizedRadius}
          fill="transparent"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset .5s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-[18px] font-bold" style={{ color }}>
          {value}%
        </span>
      </div>
    </div>
  );
}

/* ── icon-chip detail card — flat, bordered, sits inside the details panel ── */
function DetailCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: { bg: string; border: string; text: string };
}) {
  return (
    <div
      className="flex items-start gap-2.5 px-3 py-2.5 rounded-[10px] min-w-0"
      style={{ border: "1px solid #2C2C2B" }}
    >
      <div
        className="w-[26px] h-[26px] rounded-[7px] flex items-center justify-center shrink-0"
        style={{
          background: tone.bg,
          border: `1px solid ${tone.border}`,
          color: tone.text,
        }}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[9.5px] uppercase tracking-[0.08em] text-[#56534D] font-semibold mb-0.5">
          {label}
        </p>
        <p className="text-[12px] font-medium text-[#EDEBE6] truncate">
          {value}
        </p>
      </div>
    </div>
  );
}

const EMPTY_MY_WORK: MyWork = {
  totalTasks: 0,
  completedTasks: 0,
  activeTasks: 0,
  overdueTasks: 0,
};

function EmployeeProjectList({ project, onClick }: Props) {
  const source = project ?? dummyProjects[0];

  const p = {
    ...source,
    manager: source.manager ?? { id: "", name: "Unassigned" },
    myWork: source.myWork ?? EMPTY_MY_WORK,
    team: source.team ?? [],
    members: source.members ?? [],
    currentFocusTask: source.currentFocusTask ?? null,
    progress: source.progress ?? 0,
    tags: source.tags ?? [],
    department: source.department ?? "Unassigned",
    createdAt: source.createdAt ?? null,
  };

  const statusStyle = getStatusConfig(p.status);
  const priorityStyle = getPriorityConfig(p.priority);
  const prgColor = progressColor(p.progress);
  const deadlineInfo = getDeadlineLabel(p.deadline);
  const progressStatus = getProgressStatus(p.progress);

  const completionRate =
    p.myWork.totalTasks > 0
      ? Math.round((p.myWork.completedTasks / p.myWork.totalTasks) * 100)
      : p.progress;

  const visibleMembers = p.members.slice(0, 3);
  const extraMembers = p.members.length - visibleMembers.length;

  const teamNames = p.team.map((t) => t.name).join(", ") || "No team connected";

  return (
    <div
      onClick={onClick}
      className="
        group
        rounded-[18px]
        border border-[#323230]
        bg-[#1C1A19]
        hover:bg-[#201E1D]
        hover:border-[#3A3A39]
        px-8 py-6
        cursor-pointer
        transition-colors duration-150
      "
    >
      <div className="flex items-start gap-7 flex-wrap lg:flex-nowrap">
        {/* ── LEFT: same structure, tightened spacing throughout ── */}
        <div className="min-w-0 flex-1">
          {/* header */}
          <div className="flex items-start gap-3.5">
            <div
              className="w-[44px] h-[44px] rounded-[12px] flex items-center justify-center shrink-0"
              style={{
                background: "rgba(158,196,242,0.10)",
                border: "1px solid rgba(158,196,242,0.25)",
              }}
            >
              <Layers size={19} style={{ color: "#9EC4F2" }} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h3 className="text-[18px] font-semibold text-[#EDEBE6] tracking-[-0.015em]">
                  {p.title}
                </h3>
                <span
                  className="px-2.5 h-[22px] rounded-[6px] flex items-center text-[10.5px] font-semibold tracking-wide shrink-0"
                  style={{
                    background: statusStyle.bg,
                    color: statusStyle.text,
                  }}
                >
                  {statusStyle.label}
                </span>
                <span
                  className="flex items-center gap-1 px-2.5 h-[22px] rounded-[6px] text-[10.5px] font-semibold shrink-0"
                  style={{
                    background: "#201E1D",
                    border: "1px solid #2C2C2B",
                    color: priorityStyle.color,
                  }}
                >
                  <Flag size={10} />
                  {priorityStyle.label}
                </span>
              </div>

              <p className="text-[13px] text-[#79746D] leading-[1.5] max-w-[520px]">
                {p.description}
              </p>
            </div>
          </div>

          {/* inline progress bar */}
          <div className="mt-3.5">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold flex items-center gap-1.5">
                <TrendingUp size={11} />
                Overall Progress
              </p>
              <span
                className="text-[11px] font-semibold"
                style={{ color: prgColor }}
              >
                {p.progress}%
              </span>
            </div>
            <div
              className="h-[5px] rounded-full overflow-hidden"
              style={{ background: "#201E1D", border: "1px solid #2C2C2B" }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${p.progress}%`, background: prgColor }}
              />
            </div>
          </div>

          {/* metric chips */}
          <div className="flex items-stretch gap-2 mt-3.5 flex-wrap">
            <MetricChip
              icon={<ListChecks size={13} />}
              value={p.myWork.totalTasks}
              label="Total"
              color="#9EC4F2"
            />
            <MetricChip
              icon={<CheckCircle2 size={13} />}
              value={p.myWork.completedTasks}
              label="Completed"
              color="#6FA383"
            />
            <MetricChip
              icon={<Hourglass size={13} />}
              value={p.myWork.activeTasks}
              label="Active"
              color="#D3A566"
            />
            <MetricChip
              icon={<AlertTriangle size={13} />}
              value={p.myWork.overdueTasks}
              label="Overdue"
              color="#CE7253"
            />
          </div>

          <div className="h-[1px] bg-[#2C2C2B] my-4" />

          {/* ── DETAILS PANEL ── */}
          <div
            className="rounded-[14px] px-4 py-4 flex flex-col gap-3.5"
            style={{ border: "1px solid #2C2C2B" }}
          >
            <div className="grid grid-cols-2 gap-2.5">
              <DetailCard
                icon={<GitBranch size={12} />}
                label="Team Connected"
                value={teamNames}
                tone={{
                  bg: "rgba(158,196,242,0.10)",
                  border: "rgba(158,196,242,0.25)",
                  text: "#9EC4F2",
                }}
              />
              <DetailCard
                icon={<Building2 size={12} />}
                label="Department"
                value={p.department}
                tone={{
                  bg: "rgba(138,135,128,0.10)",
                  border: "rgba(138,135,128,0.22)",
                  text: "#C2BDB6",
                }}
              />
              <DetailCard
                icon={<UserRound size={12} />}
                label="Job Title"
                value={p.myRole || "Not assigned"}
                tone={{
                  bg: "rgba(206,114,83,0.10)",
                  border: "rgba(206,114,83,0.22)",
                  text: "#CE7253",
                }}
              />
              <DetailCard
                icon={<Target size={12} />}
                label="My Assignment"
                value={p.currentFocusTask?.title ?? "No active assignment"}
                tone={{
                  bg: "rgba(158,196,242,0.10)",
                  border: "rgba(158,196,242,0.22)",
                  text: "#9EC4F2",
                }}
              />
              <DetailCard
                icon={<CalendarPlus size={12} />}
                label="Project Created"
                value={formatDate(p.createdAt)}
                tone={{
                  bg: "rgba(111,163,131,0.10)",
                  border: "rgba(111,163,131,0.22)",
                  text: "#6FA383",
                }}
              />
              <DetailCard
                icon={<Clock size={12} />}
                label="Last Updated"
                value={formatDate(p.updatedAt)}
                tone={{
                  bg: "rgba(111,163,131,0.10)",
                  border: "rgba(111,163,131,0.22)",
                  text: "#6FA383",
                }}
              />
            </div>

            <div className="h-[1px] bg-[#2C2C2B]" />

            {/* tags */}
            <div>
              <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold mb-1.5 flex items-center gap-1.5">
                <Tag size={12} />
                Tags
              </p>
              <div className="flex items-center gap-1.5 flex-wrap">
                {p.tags.length > 0 ? (
                  p.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center px-2 h-[22px] rounded-[6px] text-[11px] font-medium"
                      style={{
                        background: "rgba(206,114,83,0.10)",
                        border: "1px solid rgba(206,114,83,0.25)",
                        color: "#CE7253",
                      }}
                    >
                      #{tag}
                    </span>
                  ))
                ) : (
                  <span className="text-[12px] text-[#56534D]">No tags</span>
                )}
              </div>
            </div>
          </div>

          <div className="h-[1px] bg-[#2C2C2B] my-4" />

          {/* member count badge */}
          <span
            className="inline-flex items-center gap-1.5 px-2.5 h-[24px] rounded-[6px] text-[12px] font-medium"
            style={{
              background: "rgba(158,196,242,0.10)",
              border: "1px solid rgba(158,196,242,0.22)",
              color: "#9EC4F2",
            }}
          >
            <Users2 size={13} />
            {p.members.length} {p.members.length === 1 ? "member" : "members"}{" "}
            on this project
          </span>
        </div>

        {/* ── RIGHT: unchanged colors/structure, spacing tightened to match left ── */}
        <div
          className="
            w-full lg:w-[300px] shrink-0
            rounded-[14px]
            border border-[#2C2C2B]
            bg-[#201E1D]
            group-hover:bg-[#232120]
            group-hover:border-[#343331]
            px-5 py-4
            flex flex-col gap-3.5
            transition-colors duration-150
          "
        >
          <div className="flex items-center gap-3">
            <div
              className="w-[36px] h-[36px] rounded-full border flex items-center justify-center shrink-0"
              style={{
                background: "rgba(206,114,83,0.12)",
                borderColor: "rgba(206,114,83,0.30)",
              }}
            >
              <UserRound size={16} style={{ color: "#CE7253" }} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold">
                Project Manager
              </p>
              <p className="text-[13.5px] font-medium text-[#EDEBE6] truncate">
                {p.manager.name}
              </p>
            </div>
          </div>

          <div className="h-[1px] bg-[#2C2C2B]" />

          <div className="flex items-center justify-between">
            <span className="text-[12px] text-[#8A8780] flex items-center gap-1.5">
              <CalendarDays size={13} className="text-[#56534D]" />
              {formatDate(p.deadline)}
            </span>
            <span
              className="text-[11px] font-medium"
              style={{ color: deadlineInfo.color }}
            >
              {deadlineInfo.text}
            </span>
          </div>

          <div className="h-[1px] bg-[#2C2C2B]" />

          <div className="flex flex-col gap-3">
            <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold">
              Overall Progress
            </p>
            <div className="flex items-center gap-4">
              <CircularProgress value={p.progress} color={prgColor} />
              <div className="flex-1">
                <p
                  className="text-[14px] font-semibold"
                  style={{ color: progressStatus.color }}
                >
                  {progressStatus.text}
                </p>
                <p className="text-[11px] text-[#8A8780] mt-1">
                  {p.myWork.completedTasks} of {p.myWork.totalTasks} tasks
                  completed
                </p>
                <p className="text-[11px] text-[#56534D] mt-1">
                  {completionRate}% Completion Rate
                </p>
              </div>
            </div>
          </div>

          <div className="h-[1px] bg-[#2C2C2B]" />

          <div>
            <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold mb-2 flex items-center gap-1.5">
              <Users2 size={12} />
              Members
            </p>
            <div className="flex flex-col gap-2.5">
              {visibleMembers.map((m, i) => {
                const tone = AVATAR_TONES[i % AVATAR_TONES.length];
                return (
                  <div key={i} className="flex items-center gap-2.5">
                    <div
                      className="w-[28px] h-[28px] rounded-full border flex items-center justify-center shrink-0"
                      style={{
                        background: `${tone}1F`,
                        borderColor: `${tone}45`,
                      }}
                    >
                      <span
                        className="text-[9.5px] font-bold"
                        style={{ color: tone }}
                      >
                        {getInitials(m.name)}
                      </span>
                    </div>
                    <p className="text-[12.5px] font-medium text-[#EDEBE6] truncate flex-1 min-w-0">
                      {m.name}
                    </p>
                    <span
                      className="text-[10.5px] font-medium px-2 h-[20px] rounded-[5px] flex items-center shrink-0"
                      style={{ background: `${tone}14`, color: tone }}
                    >
                      {m.role?.trim() || "Role not assigned"}
                    </span>
                  </div>
                );
              })}
              {extraMembers > 0 && (
                <div className="flex items-center gap-2.5">
                  <div className="w-[28px] h-[28px] rounded-full border border-[#2C2C2B] bg-[#242220] flex items-center justify-center shrink-0">
                    <span className="text-[9.5px] font-semibold text-[#8A8780]">
                      +{extraMembers}
                    </span>
                  </div>
                  <span className="text-[12px] text-[#56534D]">
                    {extraMembers} more{" "}
                    {extraMembers === 1 ? "member" : "members"}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="h-[1px] bg-[#2C2C2B]" />

          <div>
            <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold mb-1.5 flex items-center gap-1.5">
              <Activity size={12} />
              Project Health
            </p>
            <span
              className="inline-flex items-center px-3 h-[24px] rounded-[7px] text-[12px] font-medium"
              style={{
                background: "rgba(111,163,131,0.10)",
                border: "1px solid rgba(111,163,131,0.22)",
                color: "#6FA383",
              }}
            >
              Healthy
            </span>
            <p className="text-[11px] text-[#8A8780] mt-1.5 leading-relaxed">
              Project is progressing on schedule with no critical blockers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EmployeeProjectList;
