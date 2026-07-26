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
import { teamDummyData, AdminTeam } from "./filter-team.data";

interface Props {
  teams?: AdminTeam[];
  search?: string;
  statusFilter?: string;
  departmentFilter?: string;
  sortFilter?: string;
  onSelectTeam?: (team: AdminTeam) => void;
  onEditTeam: (team: AdminTeam, e: React.MouseEvent<HTMLButtonElement>) => void;
}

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

const AVATAR_TONES = ["#9EC4F2", "#CE7253", "#6FA383", "#8A8780", "#D3A566"];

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

function AdminTeamList({
  teams,
  search = "",
  statusFilter = "All Status",
  departmentFilter = "All Departments",
  sortFilter = "",
  onSelectTeam,
  onEditTeam,
}: Props) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // real API teams take priority; dummy data is fallback only (e.g. while loading, or in dev)
  const sourceTeams = teams && teams.length > 0 ? teams : teamDummyData;

  let filteredTeams = [...sourceTeams];

  if (search.trim()) {
    const q = search.toLowerCase();
    filteredTeams = filteredTeams.filter(
      (t) =>
        t.name?.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q) ||
        t.manager?.name?.toLowerCase().includes(q),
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
    case "Newest":
      filteredTeams.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
      break;
    case "Most Members":
    case "Largest Team":
      filteredTeams.sort((a, b) => b.members - a.members);
      break;
    case "Most Active":
      filteredTeams.sort((a, b) => b.activeTasks - a.activeTasks);
      break;
    case "Highest Completion":
    case "Highest Productivity":
      filteredTeams.sort(
        (a, b) =>
          b.completedTasks / (b.totalTasks || 1) -
          a.completedTasks / (a.totalTasks || 1),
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
        const healthStyle = getHealthStyle(team.teamHealth?.status ?? "");
        const isHovered = hoveredId === team.id;

        const visibleMembers = (team.membersPreview ?? []).slice(0, 4);
        const extraMembers =
          (team.membersPreview?.length ?? 0) - visibleMembers.length;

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

                {/* task metrics — 6 cards */}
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

                {/* bottom stats */}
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
                      Team Lead
                    </p>
                    <span
                      className="inline-flex items-center gap-2 px-3 h-[24px] rounded-[7px] text-[12px] font-medium"
                      style={{
                        background: "rgba(158,196,242,0.10)",
                        border: "1px solid rgba(158,196,242,0.22)",
                        color: "#9EC4F2",
                      }}
                    >
                      <UserRound size={13} />
                      {team.manager?.name ?? "Unassigned"}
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
                    {(team.connectedProjects ?? []).length === 0 ? (
                      <span className="text-[12px] text-[#56534D]">
                        No connected projects
                      </span>
                    ) : (
                      team.connectedProjects.map((p, i) => (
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
                    )}
                  </div>
                </div>

                {/* info grid */}
                <div className="grid grid-cols-2 gap-x-8 gap-y-4">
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
                    value={team.createdAt ? formatDate(team.createdAt) : "N/A"}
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
                        {getInitials(team.topPerformer?.name)}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13.5px] font-medium text-[#EDEBE6] truncate">
                        {team.topPerformer?.name ?? "N/A"}
                      </p>
                      <p className="text-[11px] text-[#56534D] truncate">
                        {team.topPerformer?.role ?? ""}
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
                      {team.topPerformer?.completedTasks ?? 0} tasks done
                    </span>
                    <span
                      className="px-2 h-[22px] rounded-[6px] flex items-center text-[10.5px] font-medium"
                      style={{
                        background: "rgba(158,196,242,0.12)",
                        color: "#9EC4F2",
                      }}
                    >
                      {team.topPerformer?.completionRate ?? 0}% completion
                    </span>
                  </div>
                </div>

                <div className="h-[1px] bg-[#2C2C2B]" />

                {/* member preview */}
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold mb-2 flex items-center gap-1.5">
                    <Users2 size={12} />
                    Member Preview
                  </p>
                  <div className="flex flex-col gap-2.5">
                    {visibleMembers.length === 0 ? (
                      <span className="text-[11.5px] text-[#56534D]">
                        No members yet
                      </span>
                    ) : (
                      visibleMembers.map((mate, i) => {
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
                                {mate.activity}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )}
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
                    {team.teamHealth?.status ?? "Unknown"}
                  </span>
                  <p className="text-[12px] text-[#8A8780] leading-relaxed">
                    {team.teamHealth?.message ?? ""}
                  </p>
                </div>

                <div className="h-[1px] bg-[#2C2C2B]" />

                {/* focus today */}
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold mb-2 flex items-center gap-1.5">
                    <Timer size={12} />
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

            {/* ── FOOTER: meta + action buttons ── */}
            <div className="h-[1px] bg-[#2C2C2B] my-4" />
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-2.5 flex-wrap">
                <MetaChip
                  icon={<Clock size={10} />}
                  label="Updated"
                  value={
                    team.updatedAt
                      ? formatDate(team.updatedAt)
                      : formatDate(team.createdAt)
                  }
                />
                <MetaDot />
                <MetaChip
                  icon={<Hash size={10} />}
                  label="ID"
                  value={String(team.id).slice(-6).toUpperCase()}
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
