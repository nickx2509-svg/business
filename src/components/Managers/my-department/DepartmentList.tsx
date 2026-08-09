"use client";

import React from "react";
import {
  Building2,
  Users2,
  UsersRound,
  FolderKanban,
  ListChecks,
  Hourglass,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  Crown,
  Wallet,
  Target,
  CalendarPlus,
  Gauge,
  Star,
  Mail,
  Clock,
  ShieldCheck,
  Megaphone,
  ClipboardCheck,
  BarChart3,
  ArrowUpRight,
} from "lucide-react";
import { ManagerDepartment, managerDepartment } from "./ManagerDepartment.data";

/* ─────────────────────────────────────────────────────────
   COLOUR PSYCHOLOGY — deliberate, not decorative.

   #9EC4F2  blue   → the manager's own authority: My Teams,
                     control actions. Calm, confident, "yours".
   #CE7253  clay   → head-office / financial weight: Dept Head,
                     Budget. Warm but consequence-carrying.
   #6FA383  green  → resolved good state: Verified, Closed,
                     On-time, healthy productivity.
   #D3A566  amber  → needs eyes soon, not urgent yet: Proof
                     Submitted, Paused, Planning projects.
   #C97B76  red    → reserved ONLY for Blocked / Rejected, so
                     it keeps meaning instead of becoming noise.

   Card is intentionally larger than the Employee card (more
   padding, bigger ring, bigger type) — a manager's view carries
   more weight and more decisions than an employee's.
───────────────────────────────────────────────────────── */

interface Props {
  departments?: ManagerDepartment[];
  search?: string;
  status?: string;
  head?: string;
  sort?: string;
  onSelectDepartment?: (department: ManagerDepartment) => void;
  onManageTeams?: (department: ManagerDepartment) => void;
  onViewReports?: (department: ManagerDepartment) => void;
}

function getStatusStyle(status: string) {
  switch (status?.toUpperCase()) {
    case "ACTIVE":
      return { bg: "rgba(111,163,131,0.12)", text: "#6FA383", label: "Active" };
    case "INACTIVE":
      return {
        bg: "rgba(201,123,118,0.12)",
        text: "#C97B76",
        label: "Inactive",
      };
    default:
      return { bg: "rgba(138,135,128,0.12)", text: "#8A8780", label: status };
  }
}

function getProjectStatusStyle(status: string) {
  switch (status) {
    case "Active":
      return { bg: "rgba(111,163,131,0.12)", text: "#6FA383" };
    case "Planning":
      return { bg: "rgba(211,165,102,0.12)", text: "#D3A566" };
    case "Completed":
      return { bg: "rgba(138,135,128,0.12)", text: "#8A8780" };
    default:
      return { bg: "rgba(138,135,128,0.12)", text: "#8A8780" };
  }
}

function getScoreColor(value: number, max: number) {
  const pct = (value / max) * 100;
  if (pct >= 75) return "#6FA383";
  if (pct >= 50) return "#D3A566";
  return "#C97B76";
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

const TEAM_TONES = ["#9EC4F2", "#6FA383", "#D3A566", "#CE7253"];

function ProgressRing({ value, color }: { value: number; color: string }) {
  const radius = 26;
  const stroke = 6;
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative w-[62px] h-[62px] shrink-0">
      <svg width="62" height="62" className="-rotate-90">
        <circle
          cx="31"
          cy="31"
          r={normalizedRadius}
          fill="transparent"
          stroke="#2C2C2B"
          strokeWidth={stroke}
        />
        <circle
          cx="31"
          cy="31"
          r={normalizedRadius}
          fill="transparent"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-[12.5px] font-bold" style={{ color }}>
          {value}%
        </span>
      </div>
    </div>
  );
}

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
      className="flex-1 min-w-[96px] flex flex-col gap-2 px-3.5 py-3 rounded-[11px]"
      style={{ background: "#201E1D", border: "1px solid #2C2C2B" }}
    >
      <span style={{ color }}>{icon}</span>
      <div>
        <p className="text-[19px] font-bold leading-none text-[#EDEBE6] tracking-[-0.01em]">
          {value}
        </p>
        <p className="text-[9.5px] text-[#56534D] mt-1.5 uppercase tracking-[0.06em] font-semibold">
          {label}
        </p>
      </div>
    </div>
  );
}

function AttentionChip({
  icon,
  value,
  label,
  color,
}: {
  icon: React.ReactNode;
  value: number;
  label: string;
  color: string;
}) {
  return (
    <div
      className="flex items-center gap-2.5 px-3.5 h-[42px] rounded-[10px] flex-1 min-w-[140px]"
      style={{ background: `${color}14`, border: `1px solid ${color}35` }}
    >
      <span style={{ color }}>{icon}</span>
      <span className="text-[13px] font-bold" style={{ color }}>
        {value}
      </span>
      <span className="text-[11px] text-[#8A8780] font-medium">{label}</span>
    </div>
  );
}

function InfoListRow({
  icon,
  label,
  value,
  color,
  isLast,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
  isLast?: boolean;
}) {
  return (
    <div
      className="flex items-center justify-between gap-4 px-3.5 py-2.5"
      style={{ borderBottom: isLast ? "none" : "1px solid #2C2C2B" }}
    >
      <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.06em] text-[#56534D] font-semibold shrink-0">
        {icon}
        {label}
      </span>
      <span
        className="text-[12px] font-medium truncate text-right"
        style={{ color }}
      >
        {value}
      </span>
    </div>
  );
}

/* pipeline segment shape */
const PIPELINE_STAGES = (dept: ManagerDepartment) => [
  { key: "queued", value: dept.queuedTasks, color: "#56534D", label: "Queued" },
  {
    key: "committed",
    value: dept.committedTasks,
    color: "#8A8780",
    label: "Committed",
  },
  {
    key: "inFocus",
    value: dept.inFocusTasks,
    color: "#9EC4F2",
    label: "In Focus",
  },
  { key: "paused", value: dept.pausedTasks, color: "#D3A566", label: "Paused" },
  {
    key: "proof",
    value: dept.proofSubmittedTasks,
    color: "#D3A566",
    label: "Proof",
  },
  {
    key: "blocked",
    value: dept.blockedTasks,
    color: "#C97B76",
    label: "Blocked",
  },
  {
    key: "rejected",
    value: dept.rejectedTasks,
    color: "#C97B76",
    label: "Rejected",
  },
  {
    key: "verified",
    value: dept.verifiedTasks,
    color: "#6FA383",
    label: "Verified",
  },
  { key: "closed", value: dept.closedTasks, color: "#56534D", label: "Closed" },
];

function DepartmentList({
  departments,
  search = "",
  status = "All Status",
  head = "All Heads",
  sort = "Recently Created",
  onSelectDepartment,
  onManageTeams = (dept) =>
    console.log("Manage Teams clicked — wire up a route:", dept.name),
  onViewReports = (dept) =>
    console.log("View Reports clicked — wire up a route:", dept.name),
}: Props) {
  const source =
    departments && departments.length > 0 ? departments : [managerDepartment];

  let filtered = [...source];

  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.departmentHead.name.toLowerCase().includes(q),
    );
  }

  if (status && status !== "All Status") {
    filtered = filtered.filter((d) => d.status === status);
  }

  if (head && head !== "All Heads") {
    filtered = filtered.filter((d) => d.departmentHead.name === head);
  }

  if (sort === "Most Employees") {
    filtered.sort((a, b) => b.totalEmployees - a.totalEmployees);
  }
  if (sort === "Highest Productivity") {
    filtered.sort((a, b) => b.productivity - a.productivity);
  }
  if (sort === "Recently Created") {
    filtered.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }

  if (filtered.length === 0) {
    return (
      <div className="mt-20 flex flex-col items-center justify-center text-center">
        <div className="w-14 h-14 rounded-full bg-[#201E1D] border border-[#2C2C2B] flex items-center justify-center mb-4">
          <Building2 size={20} className="text-[#56534D]" />
        </div>
        <p className="text-[15px] font-medium text-[#8A8780]">
          No departments found
        </p>
        <p className="text-[13px] text-[#56534D] mt-1">
          Try adjusting your filters
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 flex flex-col gap-5">
      {filtered.map((dept) => {
        const statusStyle = getStatusStyle(dept.status);
        const healthColor = getScoreColor(dept.departmentHealth, 100);
        const stages = PIPELINE_STAGES(dept);
        const needsAttention =
          dept.blockedTasks + dept.rejectedTasks + dept.proofSubmittedTasks;

        return (
          <div
            key={dept.id}
            onClick={() => onSelectDepartment?.(dept)}
            className="
              group relative
              rounded-[20px]
              border border-[#3A3830]
              bg-[#1E1B19]
              hover:bg-[#221F1D]
              hover:border-[#454339]
              px-8 py-8
              pb-8
              cursor-pointer
              transition-colors duration-150
              overflow-hidden
            "
          >
            {/* ── header: full width, not split like Employee card ── */}
            <div className="flex items-start gap-4">
              <div
                className="w-[48px] h-[48px] rounded-[13px] flex items-center justify-center shrink-0 text-[21px]"
                style={{
                  background: "rgba(158,196,242,0.10)",
                  border: "1px solid rgba(158,196,242,0.28)",
                }}
              >
                {dept.icon}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5 flex-wrap mb-1.5">
                  <h3 className="text-[19px] font-semibold text-[#EDEBE6] tracking-[-0.01em] truncate">
                    {dept.name}
                  </h3>
                  <span
                    className="px-2.5 h-[22px] rounded-[6px] flex items-center text-[10.5px] font-medium tracking-wide shrink-0"
                    style={{
                      background: statusStyle.bg,
                      color: statusStyle.text,
                    }}
                  >
                    {statusStyle.label}
                  </span>
                  <span
                    className="px-2.5 h-[22px] rounded-[6px] flex items-center gap-1.5 text-[10.5px] font-semibold shrink-0"
                    style={{
                      background: "rgba(158,196,242,0.12)",
                      color: "#9EC4F2",
                      border: "1px solid rgba(158,196,242,0.25)",
                    }}
                  >
                    <ShieldCheck size={11} />
                    {dept.myRole}
                  </span>
                </div>

                <p className="text-[13px] text-[#6B6560] leading-relaxed max-w-[560px] mb-2">
                  {dept.description}
                </p>

                <div className="flex items-center gap-1.5 text-[11.5px] text-[#8A8780]">
                  <Crown size={11} style={{ color: "#CE7253" }} />
                  Reports to{" "}
                  <span className="text-[#C2BDB6] font-medium">
                    {dept.departmentHead.name}
                  </span>
                  <span className="text-[#56534D]">
                    · {dept.departmentHead.designation}
                  </span>
                </div>
              </div>

              <ProgressRing value={dept.departmentHealth} color={healthColor} />
            </div>

            {/* ── needs-attention row: manager-specific, doesn't exist on Employee card ── */}
            <div className="flex items-stretch gap-2.5 mt-5 flex-wrap">
              <AttentionChip
                icon={<AlertTriangle size={15} />}
                value={dept.blockedTasks}
                label="blocked — needs unblocking"
                color="#C97B76"
              />
              <AttentionChip
                icon={<XCircle size={15} />}
                value={dept.rejectedTasks}
                label="rejected proofs"
                color="#C97B76"
              />
              <AttentionChip
                icon={<ClipboardCheck size={15} />}
                value={dept.proofSubmittedTasks}
                label="awaiting your review"
                color="#D3A566"
              />
            </div>

            {/* ── task pipeline: full width stacked bar, unique to manager ── */}
            <div className="mt-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[9.5px] uppercase tracking-[0.06em] text-[#56534D] font-semibold flex items-center gap-1.5">
                  <BarChart3 size={11} />
                  Task Pipeline · {dept.totalTasks} total
                </p>
                <p className="text-[10.5px] text-[#56534D]">
                  {needsAttention} need action
                </p>
              </div>
              <div className="w-full h-[8px] rounded-full overflow-hidden flex bg-[#2C2C2B]">
                {stages.map((s) => (
                  <div
                    key={s.key}
                    style={{
                      width: `${(s.value / dept.totalTasks) * 100}%`,
                      background: s.color,
                    }}
                    title={`${s.label}: ${s.value}`}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-x-3.5 gap-y-1 mt-2">
                {stages.map((s) => (
                  <span
                    key={s.key}
                    className="flex items-center gap-1.5 text-[10.5px] text-[#8A8780]"
                  >
                    <span
                      className="w-[6px] h-[6px] rounded-full shrink-0"
                      style={{ background: s.color }}
                    />
                    {s.label} {s.value}
                  </span>
                ))}
              </div>
            </div>

            <div className="h-[1px] bg-[#2C2C2B] my-6" />

            {/* ── body: control panel LEFT (mirrored vs Employee card), data RIGHT ── */}
            <div className="flex items-start gap-6 flex-wrap xl:flex-nowrap">
              {/* LEFT: control panel — head, budget, goals */}
              <div
                className="
                  w-full xl:w-[280px] shrink-0 order-2 xl:order-1
                  rounded-[14px]
                  border border-[#2C2C2B]
                  bg-[#201E1D]
                  px-4 py-4
                  flex flex-col gap-3.5
                "
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-[36px] h-[36px] rounded-full border flex items-center justify-center shrink-0"
                    style={{
                      background: "rgba(206,114,83,0.12)",
                      borderColor: "rgba(206,114,83,0.30)",
                    }}
                  >
                    <span
                      className="text-[11px] font-bold"
                      style={{ color: "#CE7253" }}
                    >
                      {getInitials(dept.departmentHead.name)}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9.5px] uppercase tracking-[0.06em] text-[#56534D] font-semibold flex items-center gap-1">
                      <Crown size={10} />
                      Department Head
                    </p>
                    <p className="text-[13px] font-medium text-[#EDEBE6] truncate">
                      {dept.departmentHead.name}
                    </p>
                  </div>
                </div>
                <a
                  href={`mailto:${dept.departmentHead.email}`}
                  className="flex items-center gap-1.5 text-[11px] text-[#9EC4F2] truncate -mt-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Mail size={11} />
                  {dept.departmentHead.email}
                </a>

                <div className="h-[1px] bg-[#2C2C2B]" />

                <div
                  className="rounded-[12px] overflow-hidden"
                  style={{ border: "1px solid #2C2C2B" }}
                >
                  <InfoListRow
                    icon={<Users2 size={11} />}
                    label="Managers"
                    value={String(dept.totalManagers)}
                    color="#9EC4F2"
                  />
                  <InfoListRow
                    icon={<Gauge size={11} />}
                    label="On-Time Rate"
                    value={`${dept.onTimeRate}%`}
                    color={getScoreColor(dept.onTimeRate, 100)}
                  />
                  <InfoListRow
                    icon={<Star size={11} />}
                    label="Quality"
                    value={`${dept.qualityScore.toFixed(1)} / 5`}
                    color="#D3A566"
                    isLast
                  />
                </div>

                <div className="h-[1px] bg-[#2C2C2B]" />

                {/* budget */}
                <div>
                  <p className="text-[9.5px] uppercase tracking-[0.06em] text-[#56534D] font-semibold mb-2 flex items-center gap-1.5">
                    <Wallet size={11} />
                    Budget
                  </p>
                  {dept.budget.visible ? (
                    <>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[12.5px] font-semibold text-[#EDEBE6]">
                          {dept.budget.spent}
                        </span>
                        <span className="text-[10.5px] text-[#56534D]">
                          of {dept.budget.total}
                        </span>
                      </div>
                      <div className="w-full h-[5px] rounded-full bg-[#1C1A19] overflow-hidden mb-1.5">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${
                              (parseFloat(
                                dept.budget.spent.replace(/[^0-9.]/g, ""),
                              ) /
                                parseFloat(
                                  dept.budget.total.replace(/[^0-9.]/g, ""),
                                )) *
                              100
                            }%`,
                            background: "#CE7253",
                          }}
                        />
                      </div>
                      <p className="text-[10.5px] text-[#56534D]">
                        {dept.budget.remaining} remaining
                      </p>
                    </>
                  ) : (
                    <p className="text-[12px] text-[#56534D]">Restricted</p>
                  )}
                </div>

                <div className="h-[1px] bg-[#2C2C2B]" />

                {/* goals */}
                <div>
                  <p className="text-[9.5px] uppercase tracking-[0.06em] text-[#56534D] font-semibold mb-2.5 flex items-center gap-1.5">
                    <Target size={11} />
                    Department Goals
                  </p>
                  <div className="flex flex-col gap-2.5">
                    {dept.goals.map((g, i) => (
                      <div key={i}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px] text-[#C2BDB6] truncate pr-2">
                            {g.title}
                          </span>
                          <span className="text-[10.5px] text-[#56534D] shrink-0">
                            {g.progress}%
                          </span>
                        </div>
                        <div className="w-full h-[4px] rounded-full bg-[#1C1A19] overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${g.progress}%`,
                              background: getScoreColor(g.progress, 100),
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* RIGHT: main data — performance, teams, managers, projects, feed */}
              <div className="min-w-0 flex-1 order-1 xl:order-2">
                {/* performance metrics */}
                <div className="flex items-stretch gap-2.5 flex-wrap mb-5">
                  <MetricChip
                    icon={<Gauge size={14} />}
                    value={`${dept.productivity}%`}
                    label="Productivity"
                    color="#9EC4F2"
                  />
                  <MetricChip
                    icon={<CheckCircle2 size={14} />}
                    value={`${dept.completionRate}%`}
                    label="Completion"
                    color="#6FA383"
                  />
                  <MetricChip
                    icon={<Users2 size={14} />}
                    value={dept.totalEmployees}
                    label="Employees"
                    color="#D3A566"
                  />
                  <MetricChip
                    icon={<FolderKanban size={14} />}
                    value={dept.totalProjects}
                    label="Projects"
                    color="#CE7253"
                  />
                </div>

                {/* my teams — cards, not pills: manager owns accountability per team */}
                <div className="mb-5">
                  <p className="text-[9.5px] uppercase tracking-[0.06em] text-[#56534D] font-semibold mb-2.5 flex items-center gap-1.5">
                    <UsersRound size={11} />
                    My Teams
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {dept.myTeams.map((team, i) => {
                      const tone = TEAM_TONES[i % TEAM_TONES.length];
                      return (
                        <div
                          key={team.id}
                          className="px-3.5 py-3 rounded-[11px] flex flex-col gap-2"
                          style={{
                            background: "#201E1D",
                            border: "1px solid #2C2C2B",
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[12.5px] font-medium text-[#EDEBE6] truncate">
                              {team.name}
                            </span>
                            <span
                              className="text-[11px] font-bold shrink-0"
                              style={{
                                color: getScoreColor(team.productivity, 100),
                              }}
                            >
                              {team.productivity}%
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-[10.5px] text-[#8A8780]">
                            <span className="flex items-center gap-1">
                              <Users2 size={10} style={{ color: tone }} />
                              {team.members}
                            </span>
                            <span className="flex items-center gap-1">
                              <FolderKanban size={10} style={{ color: tone }} />
                              {team.activeProjects}
                            </span>
                            <span className="flex items-center gap-1">
                              <ListChecks size={10} style={{ color: tone }} />
                              {team.activeTasks}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* managers — peers */}
                <div className="mb-5">
                  <p className="text-[9.5px] uppercase tracking-[0.06em] text-[#56534D] font-semibold mb-2.5 flex items-center gap-1.5">
                    <Users2 size={11} />
                    Managers · {dept.totalManagers}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {dept.managers.map((m) => (
                      <span
                        key={m.id}
                        className="inline-flex items-center gap-1.5 px-2.5 h-[27px] rounded-[7px] text-[11.5px] font-medium"
                        style={{
                          background: "rgba(138,135,128,0.10)",
                          border: "1px solid rgba(138,135,128,0.22)",
                          color: "#C2BDB6",
                        }}
                      >
                        {m.name}
                        <span className="opacity-60 text-[10px]">
                          {m.teams}t · {m.employees}e
                        </span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* projects */}
                <div className="mb-5">
                  <p className="text-[9.5px] uppercase tracking-[0.06em] text-[#56534D] font-semibold mb-2.5 flex items-center gap-1.5">
                    <FolderKanban size={11} />
                    Projects
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {dept.projects.map((proj) => {
                      const pStyle = getProjectStatusStyle(proj.status);
                      return (
                        <div
                          key={proj.id}
                          className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-[10px]"
                          style={{
                            background: "#201E1D",
                            border: "1px solid #2C2C2B",
                          }}
                        >
                          <span className="text-[12.5px] font-medium text-[#EDEBE6] truncate flex-1">
                            {proj.name}
                          </span>
                          <span className="text-[10.5px] text-[#56534D] truncate hidden sm:inline">
                            {proj.manager}
                          </span>
                          <span
                            className="px-2 h-[19px] rounded-[5px] flex items-center text-[9.5px] font-medium shrink-0"
                            style={{
                              background: pStyle.bg,
                              color: pStyle.text,
                            }}
                          >
                            {proj.status}
                          </span>
                          <div className="w-[64px] h-[4px] rounded-full bg-[#2C2C2B] shrink-0 overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${proj.progress}%`,
                                background: getScoreColor(proj.progress, 100),
                              }}
                            />
                          </div>
                          <span className="text-[10px] text-[#56534D] w-[28px] text-right shrink-0">
                            {proj.progress}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* combined activity feed: announcements + recent activity together */}
                <div>
                  <p className="text-[9.5px] uppercase tracking-[0.06em] text-[#56534D] font-semibold mb-2.5 flex items-center gap-1.5">
                    <Megaphone size={11} />
                    Activity Feed
                  </p>
                  <div className="flex flex-col gap-2">
                    {dept.announcements.slice(0, 1).map((a) => (
                      <div key={a.id} className="flex items-start gap-2">
                        <Megaphone
                          size={12}
                          className="mt-[2px] shrink-0 text-[#9EC4F2]"
                        />
                        <div className="min-w-0">
                          <p className="text-[12px] text-[#C2BDB6] leading-snug">
                            {a.title}
                          </p>
                          <p className="text-[10.5px] text-[#56534D] mt-0.5 flex items-center gap-1">
                            <Clock size={9} />
                            {a.date}
                          </p>
                        </div>
                      </div>
                    ))}
                    {dept.recentActivity.slice(0, 3).map((act) => (
                      <div key={act.id} className="flex items-start gap-2">
                        <div className="w-[5px] h-[5px] rounded-full bg-[#56534D] mt-[6px] shrink-0" />
                        <div className="min-w-0">
                          <p className="text-[12px] text-[#8A8780] leading-snug">
                            {act.text}
                          </p>
                          <p className="text-[10.5px] text-[#56534D] mt-0.5">
                            {act.time}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* ── hover action bar: slides up from bottom-right, manager-only quick actions ── */}
            <div
              className="
                absolute bottom-0 right-0
                translate-y-full opacity-0
                group-hover:translate-y-0 group-hover:opacity-100
                transition-all duration-200 ease-out
                flex items-center gap-2
                px-5 py-3.5
                rounded-tl-[14px]
                bg-[#26231F]
                border-t border-l border-[#3A3830]
              "
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onManageTeams?.(dept);
                }}
                className="
                  flex items-center gap-1.5 px-3 h-[32px] rounded-[8px]
                  text-[11.5px] font-medium
                  transition-colors duration-150
                "
                style={{
                  background: "rgba(158,196,242,0.12)",
                  color: "#9EC4F2",
                  border: "1px solid rgba(158,196,242,0.28)",
                }}
              >
                <UsersRound size={12} />
                Manage Teams
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onViewReports?.(dept);
                }}
                className="
                  flex items-center gap-1.5 px-3 h-[32px] rounded-[8px]
                  text-[11.5px] font-medium
                  transition-colors duration-150
                "
                style={{
                  background: "rgba(111,163,131,0.12)",
                  color: "#6FA383",
                  border: "1px solid rgba(111,163,131,0.28)",
                }}
              >
                <BarChart3 size={12} />
                View Reports
                <ArrowUpRight size={11} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default DepartmentList;
