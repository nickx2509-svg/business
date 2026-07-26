"use client";

import React, { useState } from "react";
import {
  Layers,
  Users2,
  ListChecks,
  Activity,
  FolderKanban,
  Building2,
  Wallet,
  CalendarPlus,
  CheckCircle2,
  Hourglass,
  AlertTriangle,
  ClipboardCheck,
  FileSearch,
  Trophy,
  HeartPulse,
  Timer,
  Eye,
  Pencil,
  Archive,
  MoreHorizontal,
  Clock,
  Hash,
  Crown,
} from "lucide-react";

/* ─────────────────────────────────────────────────────────
   PALETTE — copied 1:1 from EmployeeTeamList. Flat, calm, muted.
   No shadows, no gradients, no 3D, no scale/translate on hover.

   card bg          #1C1A19
   card bg hover    #201E1D
   panel bg         #201E1D
   border           #323230
   border hover     #3A3A39
   inner border     #2C2C2B
   text primary     #EDEBE6
   text muted       #8A8780
   text faint       #56534D
   accent blue      #9EC4F2
   accent clay      #CE7253
   status green     #6FA383  (Active / Healthy / Completed)
   status amber     #D3A566  (On Hold / At Watch / In progress)
   status red       #C97B76  (At Risk / Overdue)
───────────────────────────────────────────────────────── */

interface TopPerformer {
  name: string;
  role: string;
  completedTasks: number;
  completionRate: number;
}

interface TeamHealth {
  status: string;
  message: string;
}

interface MemberPreview {
  name: string;
  role: string;
}

export interface Team {
  id: string;
  name: string;
  description: string;
  status: string;

  // metric cards
  totalTasks: number;
  completedTasks: number;
  activeTasks: number;
  overdueTasks: number;

  // bottom row
  members: number;
  activeProjects: number;
  myRole: string;
  pendingApprovals: number;
  pendingReviews: number;

  connectedProjects: string[];

  // NOTE: API can send these as null (not tracked on Team model yet,
  // or departmentId not populated) — widened to match reality.
  department: string | null;
  budget: string | null;
  currentSprint: string | null;
  createdAt: string;

  // right panel
  // NOTE: API sends null when no task in the team has an assigned user yet,
  // AND the aggregation may simply not produce a teamHealth object at all
  // for some rows depending on upstream shape — so this must be optional too.
  topPerformer: TopPerformer | null;
  membersPreview: MemberPreview[];
  teamHealth?: TeamHealth | null;
  focusToday: string;

  updatedAt?: string;
}

interface Props {
  teams?: Team[];
  search?: string;
  statusFilter?: string;
  projectFilter?: string;
  sortFilter?: string;
  onSelectTeam?: (team: Team) => void;
  onEditTeam?: (team: Team) => void;
}

/* ── dummy data — manager-facing shape, wired in directly ── */
export const managerTeams: Team[] = [
  {
    id: "TEAM-001",
    name: "Backend Engineering",
    description: "Responsible for APIs, infrastructure and backend services.",
    status: "ACTIVE",

    totalTasks: 182,
    completedTasks: 161,
    activeTasks: 17,
    overdueTasks: 4,

    members: 14,
    activeProjects: 5,
    myRole: "Engineering Manager",
    pendingApprovals: 8,
    pendingReviews: 11,

    connectedProjects: [
      "Workforce OS",
      "Business Dashboard",
      "Authentication Service",
    ],

    department: "Engineering",
    budget: "$245,000",
    currentSprint: "Sprint 18",
    createdAt: "2025-01-12",
    updatedAt: "2026-07-02",

    topPerformer: {
      name: "Meet Jain",
      role: "Backend Engineer",
      completedTasks: 26,
      completionRate: 97,
    },

    membersPreview: [
      { name: "Meet Jain", role: "Backend Engineer" },
      { name: "James Walker", role: "Backend Engineer" },
      { name: "Sophia Lee", role: "DevOps Engineer" },
      { name: "Daniel Kim", role: "Backend Engineer" },
    ],

    teamHealth: {
      status: "Healthy",
      message: "Project delivery is on schedule with no major blockers.",
    },

    focusToday: "38h",
  },
  {
    id: "TEAM-002",
    name: "Product Design",
    description: "Owns product experience, design systems and research.",
    status: "ON_HOLD",

    totalTasks: 96,
    completedTasks: 58,
    activeTasks: 21,
    overdueTasks: 9,

    members: 9,
    activeProjects: 3,
    myRole: "Design Manager",
    pendingApprovals: 4,
    pendingReviews: 6,

    connectedProjects: ["Workforce OS", "Mobile App"],

    department: "Design",
    budget: "$132,000",
    currentSprint: "Sprint 11",
    createdAt: "2025-03-04",
    updatedAt: "2026-06-28",

    topPerformer: {
      name: "Aria Kapoor",
      role: "Product Designer",
      completedTasks: 19,
      completionRate: 91,
    },

    membersPreview: [
      { name: "Aria Kapoor", role: "Product Designer" },
      { name: "Grace Hall", role: "Product Designer" },
      { name: "Ryan Cooper", role: "UX Researcher" },
      { name: "Henry Adams", role: "Design Systems Lead" },
    ],

    teamHealth: {
      status: "At Risk",
      message: "Two workstreams are blocked on pending stakeholder review.",
    },

    focusToday: "22h",
  },
];

/* ── status → flat muted tone (same categorical logic as Employee page) ── */
function getStatusStyle(status: string) {
  switch (status?.toUpperCase()) {
    case "ACTIVE":
      return { bg: "rgba(111,163,131,0.12)", text: "#6FA383", label: "Active" };
    case "ON_HOLD":
      return {
        bg: "rgba(211,165,102,0.12)",
        text: "#D3A566",
        label: "On Hold",
      };
    case "AT_RISK":
      return {
        bg: "rgba(201,123,118,0.12)",
        text: "#C97B76",
        label: "At Risk",
      };
    default:
      return { bg: "rgba(138,135,128,0.12)", text: "#8A8780", label: status };
  }
}

/* health status → same flat tone system */
function getHealthStyle(status: string) {
  const s = status?.toLowerCase();
  if (s === "healthy")
    return { bg: "rgba(111,163,131,0.12)", text: "#6FA383", dot: "#6FA383" };
  if (s === "at watch" || s === "watch")
    return { bg: "rgba(211,165,102,0.12)", text: "#D3A566", dot: "#D3A566" };
  if (s === "at risk")
    return { bg: "rgba(201,123,118,0.12)", text: "#C97B76", dot: "#C97B76" };
  return { bg: "rgba(138,135,128,0.12)", text: "#8A8780", dot: "#8A8780" };
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

// NOTE: real Mongo ObjectIds have no dashes, unlike the mock "TEAM-001" ids.
// Falls back to the last 6 chars of the raw id so the "ID" chip still
// shows something short and stable instead of the full 24-char string.
function getShortId(id: string) {
  if (id.includes("-")) return id.split("-").slice(-1)[0];
  return id.slice(-6).toUpperCase();
}

const AVATAR_TONES = ["#9EC4F2", "#CE7253", "#6FA383", "#8A8780", "#D3A566"];

/* ── label (the "question") + muted highlighted value ── */
function InfoRow({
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
    <div>
      <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold mb-1 flex items-center gap-1.5">
        {icon}
        {label}
      </p>
      <span
        className="inline-flex items-center px-2.5 h-[24px] rounded-[7px] text-[12px] font-medium max-w-full truncate"
        style={{
          background: tone.bg,
          border: `1px solid ${tone.border}`,
          color: tone.text,
        }}
      >
        {value}
      </span>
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

/* ── bottom-right action buttons — behavior/markup preserved as-is,
   only recolored to the flat muted palette on hover ── */
function ActionBtn({
  icon,
  label,
  visible,
  danger,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  visible: boolean;
  danger?: boolean;
  onClick?: (e: React.MouseEvent) => void;
}) {
  const [hov, setHov] = useState(false);
  return (
    <button
      title={label}
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      className="w-[30px] h-[30px] rounded-[8px] flex items-center justify-center transition-colors duration-150"
      style={{
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? "auto" : "none",
        background: hov
          ? danger
            ? "rgba(201,123,118,0.12)"
            : "rgba(158,196,242,0.10)"
          : "#201E1D",
        border: `1px solid ${hov ? (danger ? "rgba(201,123,118,0.30)" : "rgba(158,196,242,0.25)") : "#2C2C2B"}`,
        color: hov ? (danger ? "#C97B76" : "#9EC4F2") : "#56534D",
      }}
    >
      {icon}
    </button>
  );
}

function MetaChip({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-[#56534D]">{icon}</span>
      <span className="text-[11px] text-[#56534D]">{label}</span>
      <span className="text-[11px] text-[#8A8780] font-medium">{value}</span>
    </div>
  );
}

function MetaDot() {
  return (
    <span className="w-[3px] h-[3px] rounded-full bg-[#2C2C2B] flex-shrink-0" />
  );
}

function ManagerTeamList({
  teams,
  search = "",
  statusFilter = "All Status",
  projectFilter = "All Projects",
  sortFilter = "",
  onSelectTeam,
  onEditTeam,
}: Props) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const sourceTeams = teams && teams.length > 0 ? teams : managerTeams;

  let filteredTeams = [...sourceTeams];

  if (search.trim()) {
    const q = search.toLowerCase();
    filteredTeams = filteredTeams.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q),
    );
  }

  if (statusFilter && statusFilter !== "All Status") {
    filteredTeams = filteredTeams.filter((t) => t.status === statusFilter);
  }

  if (projectFilter && projectFilter !== "All Projects") {
    switch (projectFilter) {
      case "1-2 Projects":
        filteredTeams = filteredTeams.filter((t) => t.activeProjects <= 2);
        break;
      case "3-5 Projects":
        filteredTeams = filteredTeams.filter(
          (t) => t.activeProjects >= 3 && t.activeProjects <= 5,
        );
        break;
      case "6+ Projects":
        filteredTeams = filteredTeams.filter((t) => t.activeProjects >= 6);
        break;
    }
  }

  switch (sortFilter) {
    case "Newest First":
      filteredTeams.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
      break;
    case "Most Members":
      filteredTeams.sort((a, b) => b.members - a.members);
      break;
    case "Most Active":
      filteredTeams.sort((a, b) => b.activeTasks - a.activeTasks);
      break;
    case "Highest Completion":
      // NOTE: guarded against totalTasks === 0 (real teams can have zero
      // tasks) so this doesn't produce NaN and scramble the sort.
      filteredTeams.sort((a, b) => {
        const rateA = a.totalTasks > 0 ? a.completedTasks / a.totalTasks : 0;
        const rateB = b.totalTasks > 0 ? b.completedTasks / b.totalTasks : 0;
        return rateB - rateA;
      });
      break;
  }

  if (filteredTeams.length === 0) {
    return (
      <div className="mt-20 flex flex-col items-center justify-center text-center">
        <div className="w-14 h-14 rounded-full bg-[#201E1D] border border-[#2C2C2B] flex items-center justify-center mb-4">
          <Crown size={20} className="text-[#56534D]" />
        </div>
        <p className="text-[15px] font-medium text-[#8A8780]">No teams found</p>
        <p className="text-[13px] text-[#56534D] mt-1">
          Try adjusting your filters
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 flex flex-col gap-4">
      {filteredTeams.map((team) => {
        const statusStyle = getStatusStyle(team.status);

        // NOTE: team.teamHealth itself (not just .status) can be undefined —
        // this was the source of the crash. Computed once, safely, here.
        const teamHealth = team.teamHealth ?? {
          status: "Healthy",
          message: "No health data available for this team yet.",
        };
        const healthStyle = getHealthStyle(teamHealth.status);

        const isHovered = hoveredId === team.id;

        const membersPreview = team.membersPreview ?? [];

        const visibleMembers = membersPreview.slice(0, 4);

        const extraMembers = membersPreview.length - visibleMembers.length;

        // NOTE: topPerformer can be null from the API — computed once here
        // so nothing below has to null-check it repeatedly.
        const topPerformer = team.topPerformer ?? null;

        return (
          <div
            key={team.id}
            onClick={() => onSelectTeam?.(team)}
            onMouseEnter={() => setHoveredId(team.id)}
            onMouseLeave={() => setHoveredId(null)}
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
              {/* ── LEFT: team overview ── */}
              <div className="min-w-0 flex-1">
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
                    <div className="flex items-center gap-2.5 flex-wrap mb-1">
                      <h3 className="text-[18px] font-semibold text-[#EDEBE6] tracking-[-0.01em] truncate">
                        {team.name}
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
                    </div>

                    <p className="text-[13px] text-[#6B6560] leading-relaxed max-w-[520px]">
                      {team.description}
                    </p>
                  </div>
                </div>

                {/* task metrics — 6 cards: original 4 + pending approvals/reviews */}
                <div className="grid grid-cols-3 gap-2 mt-4">
                  <MetricChip
                    icon={<ListChecks size={13} />}
                    value={team.totalTasks}
                    label="Total"
                    color="#9EC4F2"
                  />
                  <MetricChip
                    icon={<CheckCircle2 size={13} />}
                    value={team.completedTasks}
                    label="Completed"
                    color="#6FA383"
                  />
                  <MetricChip
                    icon={<Hourglass size={13} />}
                    value={team.activeTasks}
                    label="Active"
                    color="#D3A566"
                  />
                  <MetricChip
                    icon={<AlertTriangle size={13} />}
                    value={team.overdueTasks}
                    label="Overdue"
                    color="#CE7253"
                  />
                  <MetricChip
                    icon={<ClipboardCheck size={13} />}
                    value={team.pendingApprovals}
                    label="Pending Approvals"
                    color="#C97B76"
                  />
                  <MetricChip
                    icon={<FileSearch size={13} />}
                    value={team.pendingReviews}
                    label="Pending Reviews"
                    color="#8A8780"
                  />
                </div>

                <div className="h-[1px] bg-[#2C2C2B] my-4" />

                {/* bottom stats — spread across the full width so the
                    left column doesn't sit half-empty next to the panel */}
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <span className="text-[12px] text-[#8A8780] flex items-center gap-1.5">
                    <Users2 size={13} className="text-[#56534D]" />
                    {team.members} members
                  </span>

                  <span
                    className="text-[12px] flex items-center gap-1.5 px-2.5 h-[24px] rounded-[6px]"
                    style={{
                      background: "rgba(158,196,242,0.10)",
                      color: "#9EC4F2",
                    }}
                  >
                    <FolderKanban size={13} />
                    {team.activeProjects} active projects
                  </span>

                  <span
                    className="text-[12px] flex items-center gap-1.5 px-2.5 h-[24px] rounded-[6px]"
                    style={{
                      background: "rgba(201,123,118,0.10)",
                      color: "#C97B76",
                    }}
                  >
                    <ClipboardCheck size={13} />
                    {team.pendingApprovals} approvals due
                  </span>

                  <span
                    className="text-[12px] flex items-center gap-1.5 px-2.5 h-[24px] rounded-[6px]"
                    style={{
                      background: "rgba(138,135,128,0.10)",
                      color: "#C2BDB6",
                    }}
                  >
                    <FileSearch size={13} />
                    {team.pendingReviews} reviews due
                  </span>

                  <div className="flex gap-x-2 items-center">
                    <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold">
                      My Role
                    </p>
                    <span
                      className="inline-flex items-center gap-2 px-3 h-[24px] rounded-[7px] text-[12px] font-medium"
                      style={{
                        background: "rgba(158,196,242,0.10)",
                        border: "1px solid rgba(158,196,242,0.22)",
                        color: "#9EC4F2",
                      }}
                    >
                      <FolderKanban size={13} />
                      {team.myRole}
                    </span>
                  </div>
                </div>

                <div className="h-[1px] bg-[#2C2C2B] my-4" />

                {/* connected projects */}
                <div className="mb-4">
                  <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold mb-1.5 flex items-center gap-1.5">
                    <FolderKanban size={12} />
                    Connected Projects
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(team.connectedProjects ?? []).length > 0 ? (
                      (team.connectedProjects ?? []).map((p, i) => (
                        <span
                          key={i}
                          className="px-3 h-[24px] rounded-[7px] inline-flex items-center text-[12px] font-medium"
                          style={{
                            background: "rgba(138,135,128,0.10)",
                            border: "1px solid rgba(138,135,128,0.22)",
                            color: "#C2BDB6",
                          }}
                        >
                          {p}
                        </span>
                      ))
                    ) : (
                      <span className="text-[12px] text-[#56534D]">
                        No connected projects
                      </span>
                    )}
                  </div>
                </div>

                {/* info grid — spread to 3 columns so the bottom-left
                    area fills out instead of leaving a bare 2-col grid */}
                <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                  <InfoRow
                    icon={<Building2 size={12} />}
                    label="Department"
                    value={team.department ?? "No department"}
                    tone={{
                      bg: "rgba(138,135,128,0.10)",
                      border: "rgba(138,135,128,0.22)",
                      text: "#C2BDB6",
                    }}
                  />
                  <InfoRow
                    icon={<Wallet size={12} />}
                    label="Team Budget"
                    value={team.budget ?? "No Budget Provided"}
                    tone={{
                      bg: "rgba(206,114,83,0.10)",
                      border: "rgba(206,114,83,0.25)",
                      text: "#CE7253",
                    }}
                  />
                  <InfoRow
                    icon={<Timer size={12} />}
                    label="Current Sprint"
                    value={team.currentSprint ?? "No active sprint"}
                    tone={{
                      bg: "rgba(158,196,242,0.10)",
                      border: "rgba(158,196,242,0.25)",
                      text: "#9EC4F2",
                    }}
                  />
                  <InfoRow
                    icon={<CalendarPlus size={12} />}
                    label="Team Created"
                    value={formatDate(team.createdAt)}
                    tone={{
                      bg: "rgba(111,163,131,0.10)",
                      border: "rgba(111,163,131,0.22)",
                      text: "#6FA383",
                    }}
                  />
                </div>
              </div>

              {/* ── RIGHT: top performer / member preview / team health / focus today ── */}
              <div
                className="
                  w-full lg:w-[300px] shrink-0
                  rounded-[14px]
                  border border-[#2C2C2B]
                  bg-[#201E1D]
                  px-5 py-4
                  flex flex-col gap-3.5
                "
              >
                {/* top performer */}
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold mb-2 flex items-center gap-1.5">
                    <Trophy size={12} />
                    Top Performer
                  </p>
                  <div className="flex items-center gap-3">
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
                        {getInitials(topPerformer?.name ?? "--")}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13.5px] font-medium text-[#EDEBE6] truncate">
                        {topPerformer?.name ?? "No top performer yet"}
                      </p>
                      <p className="text-[11px] text-[#56534D] truncate">
                        {topPerformer?.role ?? "-"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                    <span
                      className="px-2 h-[22px] rounded-[6px] flex items-center text-[10.5px] font-medium"
                      style={{
                        background: "rgba(111,163,131,0.12)",
                        color: "#6FA383",
                      }}
                    >
                      {topPerformer?.completedTasks ?? 0} tasks done
                    </span>
                    <span
                      className="px-2 h-[22px] rounded-[6px] flex items-center text-[10.5px] font-medium"
                      style={{
                        background: "rgba(158,196,242,0.12)",
                        color: "#9EC4F2",
                      }}
                    >
                      {topPerformer?.completionRate ?? 0}% completion
                    </span>
                  </div>
                </div>

                <div className="h-[1px] bg-[#2C2C2B]" />

                {/* member preview — first 4, then a +N badge */}
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold mb-2 flex items-center gap-1.5">
                    <Users2 size={12} />
                    Member Preview
                  </p>
                  <div className="flex flex-col gap-2.5">
                    {visibleMembers.map((mate, i) => {
                      const tone = AVATAR_TONES[i % AVATAR_TONES.length];
                      return (
                        <div key={i} className="flex items-center gap-2.5">
                          <div
                            className="w-[26px] h-[26px] rounded-full border flex items-center justify-center shrink-0"
                            style={{
                              background: `${tone}1F`,
                              borderColor: `${tone}45`,
                            }}
                          >
                            <span
                              className="text-[9px] font-bold"
                              style={{ color: tone }}
                            >
                              {getInitials(mate.name)}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[12px] font-medium text-[#EDEBE6] truncate">
                              {mate.name}
                            </p>
                            <p className="text-[10.5px] text-[#56534D] truncate">
                              {mate.role}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    {extraMembers > 0 && (
                      <div className="flex items-center gap-2.5">
                        <div className="w-[26px] h-[26px] rounded-full border border-[#2C2C2B] bg-[#242220] flex items-center justify-center shrink-0">
                          <span className="text-[9px] font-semibold text-[#8A8780]">
                            +{extraMembers}
                          </span>
                        </div>
                        <span className="text-[11.5px] text-[#56534D]">
                          {extraMembers} more{" "}
                          {extraMembers === 1 ? "member" : "members"}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="h-[1px] bg-[#2C2C2B]" />

                {/* team health */}
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold mb-2 flex items-center gap-1.5">
                    <HeartPulse size={12} />
                    Team Health
                  </p>
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 h-[22px] rounded-[6px] text-[11px] font-medium mb-2"
                    style={{
                      background: healthStyle.bg,
                      color: healthStyle.text,
                    }}
                  >
                    <span
                      className="w-[6px] h-[6px] rounded-full"
                      style={{ background: healthStyle.dot }}
                    />
                    {teamHealth.status}
                  </span>
                  <p className="text-[12px] text-[#8A8780] leading-relaxed">
                    {teamHealth.message}
                  </p>
                </div>

                <div className="h-[1px] bg-[#2C2C2B]" />

                {/* focus today */}
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold mb-2 flex items-center gap-1.5">
                    <Activity size={12} />
                    Focus Today
                  </p>
                  <p className="text-[12px] text-[#C2BDB6] leading-relaxed">
                    Team logged{" "}
                    <span className="text-[#9EC4F2] font-medium">
                      {team.focusToday}
                    </span>{" "}
                    of combined focus time today.
                  </p>
                </div>
              </div>
            </div>

            {/* ── FOOTER: meta + action buttons — markup/behavior preserved
                 exactly, buttons keep a fixed 30x30 hit area so nothing
                 shifts on hover ── */}
            <div className="h-[1px] bg-[#2C2C2B] my-4" />
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-2.5 flex-wrap">
                <MetaChip
                  icon={<Clock size={10} />}
                  label="Updated"
                  value={formatDate(team.updatedAt ?? team.createdAt)}
                />
                <MetaDot />
                <MetaChip
                  icon={<Hash size={10} />}
                  label="ID"
                  value={getShortId(team.id)}
                />
                <MetaDot />
                <MetaChip
                  icon={<Users2 size={10} />}
                  label="Members"
                  value={`${team.members} people`}
                />
              </div>

              <div className="flex items-center gap-1 flex-shrink-0">
                <ActionBtn
                  icon={<Eye size={13} />}
                  label="View"
                  visible={isHovered}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectTeam?.(team);
                  }}
                />
                <ActionBtn
                  icon={<Pencil size={13} />}
                  label="Edit"
                  visible={isHovered}
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditTeam?.(team);
                  }}
                />
                <ActionBtn
                  icon={<Archive size={13} />}
                  label="Archive"
                  visible={isHovered}
                  danger
                />
                <ActionBtn
                  icon={<MoreHorizontal size={13} />}
                  label="More"
                  visible={isHovered}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default ManagerTeamList;
