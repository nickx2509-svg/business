"use client";

import React, { useState } from "react";
import {
  Layers,
  Users2,
  ListChecks,
  UserRound,
  FolderKanban,
  Building2,
  Wallet,
  CalendarPlus,
  CheckCircle2,
  Hourglass,
  AlertTriangle,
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
import { teamDummyData } from "./filter-team.data";

/* ─────────────────────────────────────────────────────────
   PALETTE — copied 1:1 from Employee / Manager pages. Flat,
   calm, muted. No shadows, no gradients, no 3D, no scale on hover.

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
   status muted     #8A8780  (Archived)
───────────────────────────────────────────────────────── */

interface Props {
  search?: string;
  statusFilter?: string;
  departmentFilter?: string;
  sortFilter?: string;
  onSelectTeam?: (team: teamDummyData) => void;
  onEditTeam: (
    team: teamDummyData,
    e: React.MouseEvent<HTMLButtonElement>,
  ) => void;
}

/* ── status → flat muted tone (same categorical logic as Employee/Manager) ── */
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
    case "ARCHIVED":
      return {
        bg: "rgba(138,135,128,0.12)",
        text: "#8A8780",
        label: "Archived",
      };
    default:
      return { bg: "rgba(138,135,128,0.12)", text: "#8A8780", label: status };
  }
}

/* health status → same flat tone system */
function getHealthStyle(status: string) {
  const s = status?.toLowerCase();
  if (s === "healthy" || s === "completed")
    return { bg: "rgba(111,163,131,0.12)", text: "#6FA383", dot: "#6FA383" };
  if (s === "at watch" || s === "watch")
    return { bg: "rgba(211,165,102,0.12)", text: "#D3A566", dot: "#D3A566" };
  if (s === "at risk")
    return { bg: "rgba(201,123,118,0.12)", text: "#C97B76", dot: "#C97B76" };
  return { bg: "rgba(138,135,128,0.12)", text: "#8A8780", dot: "#8A8780" };
}

function getInitials(name?: string | null) {
  if (!name) return "--";
  return name
    .trim()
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

/* cycle avatar tint across the palette — flat, muted, no neon */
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
      <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold mb-1.5 flex items-center gap-1.5">
        {icon}
        {label}
      </p>
      <span
        className="inline-flex items-center px-2.5 h-[26px] rounded-[7px] text-[12px] font-medium max-w-full truncate"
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
      className="flex-1 min-w-[92px] flex flex-col gap-2 px-3.5 py-3 rounded-[10px] transition-colors duration-150"
      style={{ background: "#201E1D", border: "1px solid #2C2C2B" }}
    >
      <span style={{ color }}>{icon}</span>
      <div>
        <p className="text-[20px] font-bold leading-none text-[#EDEBE6] tracking-[-0.01em]">
          {value}
        </p>
        <p className="text-[10px] text-[#56534D] mt-1.5 uppercase tracking-[0.07em] font-semibold">
          {label}
        </p>
      </div>
    </div>
  );
}

/* ── bottom-right action buttons — markup/behavior preserved exactly,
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
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const [hov, setHov] = useState(false);
  return (
    <button
      title={label}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(e);
      }}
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

/* ── Main component — sources directly from teamDummyData, no `teams` prop ── */
function AdminTeamList({
  search = "",
  statusFilter = "All Status",
  departmentFilter = "All Departments",
  sortFilter = "",
  onSelectTeam,
  onEditTeam,
}: Props) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  let filteredTeams = [...teamDummyData];

  if (search.trim()) {
    const q = search.toLowerCase();
    filteredTeams = filteredTeams.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.manager.name.toLowerCase().includes(q),
    );
  }

  if (statusFilter && statusFilter !== "All Status") {
    filteredTeams = filteredTeams.filter((t) => t.status === statusFilter);
  }

  if (departmentFilter && departmentFilter !== "All Departments") {
    filteredTeams = filteredTeams.filter(
      (t) => t.department === departmentFilter,
    );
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
      filteredTeams.sort(
        (a, b) =>
          b.completedTasks / b.totalTasks - a.completedTasks / a.totalTasks,
      );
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
        const healthStyle = getHealthStyle(team.teamHealth.status);
        const isHovered = hoveredId === team.id;

        const visibleMembers = team.membersPreview.slice(0, 3);
        const extraCount = team.membersPreview.length - visibleMembers.length;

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
              px-8 py-7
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
                    <div className="flex items-center gap-2.5 flex-wrap mb-1.5">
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

                {/* task metrics */}
                <div className="flex items-stretch gap-2.5 mt-6 flex-wrap">
                  <MetricChip
                    icon={<ListChecks size={14} />}
                    value={team.totalTasks}
                    label="Total"
                    color="#9EC4F2"
                  />
                  <MetricChip
                    icon={<CheckCircle2 size={14} />}
                    value={team.completedTasks}
                    label="Completed"
                    color="#6FA383"
                  />
                  <MetricChip
                    icon={<Hourglass size={14} />}
                    value={team.activeTasks}
                    label="Active"
                    color="#D3A566"
                  />
                  <MetricChip
                    icon={<AlertTriangle size={14} />}
                    value={team.overdueTasks}
                    label="Overdue"
                    color="#CE7253"
                  />
                </div>

                <div className="h-[1px] bg-[#2C2C2B] my-6" />

                {/* bottom stats */}
                <div className="flex items-center gap-5 flex-wrap">
                  <span className="text-[12px] text-[#8A8780] flex items-center gap-1.5">
                    <Users2 size={13} className="text-[#56534D]" />
                    {team.members} members
                  </span>
                  <span className="text-[#2C2C2B]">•</span>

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
                  <span className="text-[#2C2C2B]">•</span>

                  <div className="flex gap-x-2 items-center">
                    <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold">
                      Department
                    </p>
                    <span
                      className="inline-flex items-center gap-2 px-3 h-[26px] rounded-[7px] text-[12px] font-medium"
                      style={{
                        background: "rgba(158,196,242,0.10)",
                        border: "1px solid rgba(158,196,242,0.22)",
                        color: "#9EC4F2",
                      }}
                    >
                      <Building2 size={13} />
                      {team.department}
                    </span>
                  </div>
                </div>

                <div className="h-[1px] bg-[#2C2C2B] my-6" />

                {/* connected projects */}
                <div className="mb-6">
                  <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold mb-2 flex items-center gap-1.5">
                    <FolderKanban size={12} />
                    Connected Projects
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {team.connectedProjects.map((p, i) => (
                      <span
                        key={i}
                        className="px-3 h-[26px] rounded-[7px] inline-flex items-center text-[12px] font-medium"
                        style={{
                          background: "rgba(138,135,128,0.10)",
                          border: "1px solid rgba(138,135,128,0.22)",
                          color: "#C2BDB6",
                        }}
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>

                {/* info grid */}
                <div className="grid grid-cols-2 gap-x-10 gap-y-5">
                  <InfoRow
                    icon={<Building2 size={12} />}
                    label="Department"
                    value={team.department}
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

              {/* ── RIGHT: Team Lead → Top Performer → Member Preview → Team Health ── */}
              <div
                className="
                  w-full lg:w-[300px] shrink-0
                  rounded-[14px]
                  border border-[#2C2C2B]
                  bg-[#201E1D]
                  px-5 py-4
                  flex flex-col gap-3
                "
              >
                {/* team lead */}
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
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold">
                      Team Lead
                    </p>
                    <p className="text-[13.5px] font-medium text-[#EDEBE6] truncate">
                      {team.manager.name}
                    </p>
                    <p className="text-[11px] text-[#56534D] truncate">
                      {team.manager.role}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Timer size={11} className="text-[#56534D]" />
                    <span className="text-[10.5px] text-[#8A8780] font-medium">
                      {team.focusToday}
                    </span>
                  </div>
                </div>

                <div className="h-[1px] bg-[#2C2C2B]" />

                {/* top performer */}
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold mb-2.5 flex items-center gap-1.5">
                    <Trophy size={12} />
                    Top Performer
                  </p>
                  <div className="flex items-center gap-3">
                    <div
                      className="w-[36px] h-[36px] rounded-full border flex items-center justify-center shrink-0"
                      style={{
                        background: "rgba(158,196,242,0.12)",
                        borderColor: "rgba(158,196,242,0.30)",
                      }}
                    >
                      <span
                        className="text-[11px] font-bold"
                        style={{ color: "#9EC4F2" }}
                      >
                        {getInitials(team.topPerformer.name)}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13.5px] font-medium text-[#EDEBE6] truncate">
                        {team.topPerformer.name}
                      </p>
                      <p className="text-[11px] text-[#56534D] truncate">
                        {team.topPerformer.role}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-3 flex-wrap">
                    <span
                      className="px-2 h-[22px] rounded-[6px] flex items-center text-[10.5px] font-medium"
                      style={{
                        background: "rgba(111,163,131,0.12)",
                        color: "#6FA383",
                      }}
                    >
                      {team.topPerformer.completedTasks} tasks done
                    </span>
                    <span
                      className="px-2 h-[22px] rounded-[6px] flex items-center text-[10.5px] font-medium"
                      style={{
                        background: "rgba(158,196,242,0.12)",
                        color: "#9EC4F2",
                      }}
                    >
                      {team.topPerformer.completionRate}% completion
                    </span>
                  </div>
                </div>

                <div className="h-[1px] bg-[#2C2C2B]" />

                {/* member preview */}
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold mb-2.5 flex items-center gap-1.5">
                    <Users2 size={12} />
                    Member Preview
                  </p>
                  <div className="flex flex-col gap-3">
                    {visibleMembers.map((mate, i) => {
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
                              {getInitials(mate.name)}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[12.5px] font-medium text-[#EDEBE6] truncate">
                              {mate.name}
                            </p>
                            <p className="text-[11px] text-[#56534D] truncate">
                              {mate.activity}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    {extraCount > 0 && (
                      <div className="flex items-center gap-2.5">
                        <div className="w-[28px] h-[28px] rounded-full border border-[#2C2C2B] bg-[#242220] flex items-center justify-center shrink-0">
                          <span className="text-[9.5px] font-semibold text-[#8A8780]">
                            +{extraCount}
                          </span>
                        </div>
                        <span className="text-[12px] text-[#56534D]">
                          {extraCount} more{" "}
                          {extraCount === 1 ? "member" : "members"}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="h-[1px] bg-[#2C2C2B]" />

                {/* team health */}
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold mb-2.5 flex items-center gap-1.5">
                    <HeartPulse size={12} />
                    Team Health
                  </p>
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 h-[24px] rounded-[6px] text-[11px] font-medium mb-2.5"
                    style={{
                      background: healthStyle.bg,
                      color: healthStyle.text,
                    }}
                  >
                    <span
                      className="w-[6px] h-[6px] rounded-full"
                      style={{ background: healthStyle.dot }}
                    />
                    {team.teamHealth.status}
                  </span>
                  <p className="text-[12px] text-[#8A8780] leading-relaxed">
                    {team.teamHealth.message}
                  </p>
                </div>
              </div>
            </div>
            {/* ── FOOTER: meta + action buttons — markup/behavior preserved,
                 only recolored to the flat palette, shown on card hover ── */}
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
                  value={team.id.slice(-6).toUpperCase()}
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
                  onClick={() => onSelectTeam?.(team)}
                />
                <ActionBtn
                  icon={<Pencil size={13} />}
                  label="Edit"
                  visible={isHovered}
                  onClick={(e) => onEditTeam(team, e)}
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

export default AdminTeamList;
