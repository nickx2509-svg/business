"use client";

import React from "react";
import {
  ChevronRight,
  Users,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";

interface Team {
  id: string;
  name: string;
  manager: string;
  department: string;
  status: string;
  health: string;
  members: number;
  activeTasks: number;
  overdueTasks: number;
  completedTasks: number;
  totalTasks: number;
  completionRate: number;
  lastActivity: string;
  createdAt: string;
  trend?: "up" | "down" | "stable";
  focusCount?: number;
  blockedCount?: number;
  avatarColors?: string[];
}

interface Props {
  teams: Team[];
  search: string;
  statusFilter: string;
  healthFilter: string;
  sizeFilter: string;
  sortFilter: string;
  onSelectTeam: (team: Team) => void;
}

/* ── dummy data ── */
const DUMMY_TEAMS: Team[] = [
  {
    id: "team_001",
    name: "Engineering",
    manager: "Sara Khan",
    department: "Product & Tech",
    status: "ACTIVE",
    health: "Healthy",
    members: 12,
    activeTasks: 9,
    overdueTasks: 1,
    completedTasks: 41,
    totalTasks: 50,
    completionRate: 82,
    lastActivity: "10m ago",
    createdAt: "Jan 2026",
    trend: "up",
    focusCount: 4,
    blockedCount: 1,
    avatarColors: ["#6DB2F8", "#73D29F", "#B996FF"],
  },
  {
    id: "team_002",
    name: "Design Team",
    manager: "Riya Sharma",
    department: "Product & Design",
    status: "ACTIVE",
    health: "Stable",
    members: 6,
    activeTasks: 5,
    overdueTasks: 2,
    completedTasks: 18,
    totalTasks: 24,
    completionRate: 65,
    lastActivity: "1h ago",
    createdAt: "Feb 2026",
    trend: "stable",
    focusCount: 2,
    blockedCount: 2,
    avatarColors: ["#B996FF", "#F0B85A", "#73D29F"],
  },
  {
    id: "team_003",
    name: "Marketing",
    manager: "James Park",
    department: "Growth",
    status: "ACTIVE",
    health: "Needs Attention",
    members: 5,
    activeTasks: 2,
    overdueTasks: 4,
    completedTasks: 9,
    totalTasks: 18,
    completionRate: 38,
    lastActivity: "3h ago",
    createdAt: "Mar 2026",
    trend: "down",
    focusCount: 1,
    blockedCount: 3,
    avatarColors: ["#F0B85A", "#E87B7B"],
  },
  {
    id: "team_004",
    name: "Operations",
    manager: "Meera Iyer",
    department: "Ops & Infra",
    status: "PENDING",
    health: "Stable",
    members: 8,
    activeTasks: 4,
    overdueTasks: 0,
    completedTasks: 22,
    totalTasks: 28,
    completionRate: 71,
    lastActivity: "5h ago",
    createdAt: "Apr 2026",
    trend: "up",
    focusCount: 3,
    blockedCount: 0,
    avatarColors: ["#73D29F", "#6DB2F8", "#F0B85A"],
  },
  {
    id: "team_005",
    name: "Finance",
    manager: "Carlos Reyes",
    department: "Finance & Legal",
    status: "INACTIVE",
    health: "Needs Attention",
    members: 4,
    activeTasks: 1,
    overdueTasks: 3,
    completedTasks: 6,
    totalTasks: 14,
    completionRate: 28,
    lastActivity: "2 days ago",
    createdAt: "May 2026",
    trend: "down",
    focusCount: 0,
    blockedCount: 2,
    avatarColors: ["#E87B7B", "#B996FF"],
  },
];

/* ── helpers ── */
function getStatusStyle(status: string) {
  if (status === "ACTIVE")
    return {
      bg: "rgba(115,210,159,0.08)",
      text: "#73D29F",
      border: "rgba(115,210,159,0.20)",
      dot: "#73D29F",
      label: "Active",
    };
  if (status === "PENDING")
    return {
      bg: "rgba(240,184,90,0.08)",
      text: "#F0B85A",
      border: "rgba(240,184,90,0.20)",
      dot: "#F0B85A",
      label: "Pending",
    };
  return {
    bg: "rgba(232,123,123,0.08)",
    text: "#E87B7B",
    border: "rgba(232,123,123,0.20)",
    dot: "#E87B7B",
    label: "Inactive",
  };
}

function getHealthStyle(health: string) {
  if (health === "Healthy")
    return {
      bg: "rgba(115,210,159,0.08)",
      text: "#73D29F",
      border: "rgba(115,210,159,0.20)",
      icon: CheckCircle2,
    };
  if (health === "Stable")
    return {
      bg: "rgba(240,184,90,0.08)",
      text: "#F0B85A",
      border: "rgba(240,184,90,0.20)",
      icon: Activity,
    };
  return {
    bg: "rgba(232,123,123,0.08)",
    text: "#E87B7B",
    border: "rgba(232,123,123,0.20)",
    icon: AlertTriangle,
  };
}

function getBarColor(rate: number) {
  if (rate >= 75) return "#73D29F";
  if (rate >= 50) return "#F0B85A";
  return "#E87B7B";
}

function TrendIcon({ trend }: { trend?: "up" | "down" | "stable" }) {
  if (trend === "up")
    return <TrendingUp size={12} className="text-[#73D29F]" />;
  if (trend === "down")
    return <TrendingDown size={12} className="text-[#E87B7B]" />;
  return <Minus size={12} className="text-[#8A847D]" />;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function StatPill({
  value,
  label,
  warn,
}: {
  value: number;
  label: string;
  warn?: boolean;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span
        className="text-[15px] font-semibold"
        style={{ color: warn && value > 0 ? "#E87B7B" : "#D5D1CB" }}
      >
        {value}
      </span>
      <span className="text-[10px] uppercase tracking-[0.06em] text-[#56524C] font-medium">
        {label}
      </span>
    </div>
  );
}

function ManagerTeamList({
  teams,
  search,
  statusFilter,
  healthFilter,
  sizeFilter,
  sortFilter,
  onSelectTeam,
}: Props) {
  const source = teams && teams.length > 0 ? teams : DUMMY_TEAMS;
  let filtered = [...source];

  if (search) {
    filtered = filtered.filter(
      (t) =>
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.manager.toLowerCase().includes(search.toLowerCase()),
    );
  }
  if (statusFilter !== "All Status")
    filtered = filtered.filter((t) => t.status === statusFilter);
  if (healthFilter !== "All Health")
    filtered = filtered.filter((t) => t.health === healthFilter);
  if (sizeFilter !== "All Sizes") {
    filtered = filtered.filter((t) => {
      if (sizeFilter === "Small") return t.members <= 5;
      if (sizeFilter === "Medium") return t.members >= 6 && t.members <= 10;
      if (sizeFilter === "Large") return t.members >= 11;
      return true;
    });
  }
  if (sortFilter === "Most Members")
    filtered.sort((a, b) => b.members - a.members);
  if (sortFilter === "Most Active")
    filtered.sort((a, b) => b.activeTasks - a.activeTasks);
  if (sortFilter === "Highest Completion")
    filtered.sort((a, b) => b.completionRate - a.completionRate);
  if (sortFilter === "Needs Attention")
    filtered.sort((a) => (a.health === "Needs Attention" ? -1 : 1));

  if (filtered.length === 0) {
    return (
      <div className="mt-16 flex flex-col items-center justify-center text-center">
        <div className="w-12 h-12 rounded-full bg-[#242421] border border-[#2E2E2B] flex items-center justify-center mb-4">
          <Users size={18} className="text-[#504E4A]" />
        </div>
        <p className="text-[14px] font-medium text-[#8A847D]">No teams found</p>
        <p className="text-[12px] text-[#56524C] mt-1">
          Try adjusting your filters
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 flex flex-col gap-3">
      {filtered.map((team) => {
        const statusStyle = getStatusStyle(team.status);
        const healthStyle = getHealthStyle(team.health);
        const HealthIcon = healthStyle.icon;
        const barColor = getBarColor(team.completionRate);

        return (
          <div
            key={team.id}
            onClick={() => onSelectTeam(team)}
            className="
              group cursor-pointer
              rounded-[20px]
              border border-[#2A2A27]
              bg-[#1E1E1C]
              px-5 py-5
              hover:border-[#363632]
              hover:bg-[#222220]
              transition-all duration-200
            "
          >
            {/* ── row 1: name + status badge ── */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                {/* team initial badge */}
                <div className="w-[38px] h-[38px] rounded-[10px] bg-[#252522] border border-[#2E2E2B] flex items-center justify-center text-[13px] font-bold text-[#D5D1CB] flex-shrink-0 group-hover:border-[#3A3A37] transition-colors">
                  {team.name.charAt(0)}
                </div>

                <div className="min-w-0">
                  <h3 className="text-[15px] font-semibold text-[#F5F3EF] truncate leading-tight">
                    {team.name}
                  </h3>
                  <p className="text-[12px] text-[#66625D] mt-0.5">
                    <span className="text-[#8A847D]">{team.manager}</span>
                    <span className="mx-1.5 text-[#34342F]">·</span>
                    {team.department}
                  </p>
                </div>
              </div>

              {/* status badge */}
              <div
                className="flex items-center gap-1.5 px-2.5 h-[26px] rounded-full flex-shrink-0 text-[10.5px] font-semibold border"
                style={{
                  background: statusStyle.bg,
                  color: statusStyle.text,
                  borderColor: statusStyle.border,
                }}
              >
                <span
                  className="w-[5px] h-[5px] rounded-full"
                  style={{ background: statusStyle.dot }}
                />
                {statusStyle.label}
              </div>
            </div>

            {/* ── row 2: progress bar ── */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] uppercase tracking-[0.07em] text-[#56524C] font-semibold flex items-center gap-1.5">
                  Completion
                  <TrendIcon trend={team.trend} />
                </span>
                <span
                  className="text-[12px] font-semibold"
                  style={{ color: barColor }}
                >
                  {team.completionRate}%
                </span>
              </div>
              <div className="h-[4px] rounded-full bg-[#262624] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${team.completionRate}%`,
                    background: barColor,
                  }}
                />
              </div>
            </div>

            {/* ── row 3: stats ── */}
            <div className="mt-4 h-[1px] bg-[#252522]" />
            <div className="mt-4 flex items-center gap-6">
              <StatPill value={team.members} label="Members" />
              <StatPill value={team.activeTasks} label="Active" />
              <StatPill value={team.overdueTasks} label="Overdue" warn />
              <StatPill value={team.blockedCount ?? 0} label="Blocked" warn />
              <StatPill value={team.completedTasks} label="Done" />

              {/* avatar stack */}
              <div className="ml-auto flex items-center gap-0">
                {(team.avatarColors ?? []).slice(0, 3).map((color, i) => (
                  <div
                    key={i}
                    style={{
                      background: `${color}22`,
                      borderColor: `${color}40`,
                      color,
                      zIndex: 3 - i,
                    }}
                    className="w-[24px] h-[24px] rounded-full border-[1.5px] flex items-center justify-center text-[9px] font-bold -ml-2 first:ml-0"
                  >
                    {getInitials(team.manager)[i] ?? team.name[i] ?? "?"}
                  </div>
                ))}
                {team.members > 3 && (
                  <div className="w-[24px] h-[24px] rounded-full bg-[#252522] border border-[#2E2E2B] flex items-center justify-center text-[8px] font-semibold text-[#8A847D] -ml-2">
                    +{team.members - 3}
                  </div>
                )}
              </div>
            </div>

            {/* ── row 4: health + meta + view ── */}
            <div className="mt-4 flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3 flex-wrap">
                {/* health pill */}
                <div
                  className="flex items-center gap-1.5 px-2.5 h-[24px] rounded-full text-[10px] font-semibold border"
                  style={{
                    background: healthStyle.bg,
                    color: healthStyle.text,
                    borderColor: healthStyle.border,
                  }}
                >
                  <HealthIcon size={10} />
                  {team.health}
                </div>

                {/* meta */}
                <div className="flex items-center gap-1.5 text-[11px] text-[#56524C]">
                  <Clock size={10} />
                  {team.lastActivity}
                </div>

                <span className="text-[11px] text-[#56524C]">
                  Since {team.createdAt}
                </span>
              </div>

              {/* view button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectTeam(team);
                }}
                className="
                  h-[30px] px-3 rounded-[8px]
                  border border-[#2A2A27]
                  text-[#8A847D] text-[11px] font-medium
                  flex items-center gap-1.5
                  group-hover:border-[#363632] group-hover:text-[#C2BDB6]
                  transition-all duration-200
                "
              >
                View
                <ChevronRight size={11} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default ManagerTeamList;
