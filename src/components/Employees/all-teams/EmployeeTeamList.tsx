"use client";

import React from "react";
import { ChevronRight, Crown } from "lucide-react";

interface Props {
  search: string;
  teamStatus: string;
  sort: string;
  onSelectTeam: (team: any) => void;
}

/* ── dummy data — replace with real API later ── */
const DUMMY_TEAMS = [
  {
    id: "team_001",
    name: "Design Team",
    manager: "Rahul Sharma",
    department: "Product",
    status: "ACTIVE",
    members: 6,
    activeTasks: 4,
    completedTasks: 18,
    totalTasks: 22,
    completionRate: 82,
    lastActivity: "2h ago",
    joinedDate: "Mar 2026",
    avatarColors: ["#9B80E8", "#52C48A", "#E8884A"],
  },
  {
    id: "team_002",
    name: "Engineering",
    manager: "Ahmed Khan",
    department: "Product",
    status: "ACTIVE",
    members: 12,
    activeTasks: 9,
    completedTasks: 41,
    totalTasks: 50,
    completionRate: 70,
    lastActivity: "8h ago",
    joinedDate: "Jan 2026",
    avatarColors: ["#D4A85A", "#E86060", "#52C48A"],
  },
  {
    id: "team_003",
    name: "Marketing",
    manager: "Sara Khan",
    department: "Growth",
    status: "ON_HOLD",
    members: 5,
    activeTasks: 1,
    completedTasks: 12,
    totalTasks: 14,
    completionRate: 58,
    lastActivity: "2 days ago",
    joinedDate: "May 2026",
    avatarColors: ["#E8A030", "#9B80E8"],
  },
];

function getStatusStyle(status: string) {
  if (status === "ACTIVE")
    return { bg: "rgba(82,196,138,0.10)", text: "#73D29F", label: "Active" };
  if (status === "ON_HOLD")
    return { bg: "rgba(232,160,48,0.10)", text: "#F0B85A", label: "On Hold" };
  return { bg: "rgba(232,96,96,0.10)", text: "#E87B7B", label: status };
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function EmployeeTeamList({
  teams,
  search,
  teamStatus,
  sort,
  onSelectTeam,
}: Props) {
  /* fallback to dummy data when no real teams passed yet */
  const sourceTeams = teams && teams.length > 0 ? teams : DUMMY_TEAMS;

  let filteredTeams = [...sourceTeams];

  /* search */
  if (search) {
    filteredTeams = filteredTeams.filter(
      (t) =>
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.manager.toLowerCase().includes(search.toLowerCase()),
    );
  }

  /* status filter */
  if (teamStatus && teamStatus !== "All Status") {
    filteredTeams = filteredTeams.filter((t) => t.status === teamStatus);
  }

  /* sort */
  if (sort === "Most Members") {
    filteredTeams.sort((a, b) => b.members - a.members);
  }
  if (sort === "Highest Completion") {
    filteredTeams.sort((a, b) => b.completionRate - a.completionRate);
  }
  if (sort === "Most Active") {
    filteredTeams.sort((a, b) => b.activeTasks - a.activeTasks);
  }

  if (filteredTeams.length === 0) {
    return (
      <div className="mt-16 flex flex-col items-center justify-center text-center">
        <div className="w-12 h-12 rounded-full bg-[#242421] border border-[#2E2E2B] flex items-center justify-center mb-4">
          <Crown size={18} className="text-[#504E4A]" />
        </div>
        <p className="text-[14px] font-medium text-[#8A8780]">No teams found</p>
        <p className="text-[12px] text-[#504E4A] mt-1">
          Try adjusting your filters
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 flex flex-col gap-3">
      {filteredTeams.map((team) => {
        const statusStyle = getStatusStyle(team.status);

        return (
          <div
            key={team.id}
            onClick={() => onSelectTeam(team)}
            className="
              group
              rounded-[18px]
              border border-[#2A2A27]

            bg-[#1B1B19]

            hover:bg-[#20201D]
            hover:border-[#3B3B36]
              px-6 py-5
              cursor-pointer
              transition-all duration-200
            "
          >
            {/* ── top row ── */}
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-[15px] font-semibold text-[#F5F3EF] tracking-[-0.01em]">
                  {team.name}
                </h3>
                <p className="mt-1 text-[12px] text-[#6B6560]">
                  Managed by{" "}
                  <span className="text-[#8A8780]">{team.manager}</span>
                </p>
              </div>

              <div
                className="px-3 h-[26px] rounded-full flex items-center text-[10.5px] font-medium tracking-wide"
                style={{ background: statusStyle.bg, color: statusStyle.text }}
              >
                {statusStyle.label}
              </div>
            </div>

            {/* ── progress bar ── */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] uppercase tracking-[0.08em] text-[#504E4A] font-semibold">
                  Team Completion
                </span>
                <span className="text-[12px] font-medium text-[#C2BDB6]">
                  {team.completionRate}%
                </span>
              </div>
              <div className="h-[5px] rounded-full bg-[#262624] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${team.completionRate}%`,
                    background:
                      team.completionRate >= 75
                        ? "#52C48A"
                        : team.completionRate >= 50
                          ? "#E8A030"
                          : "#E86060",
                  }}
                />
              </div>
            </div>

            {/* ── divider ── */}
            <div className="h-[1px] bg-[#262624] my-4" />

            {/* ── bottom row ── */}
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-4 flex-wrap">
                {/* avatar stack */}
                <div className="flex items-center">
                  {team.avatarColors
                    .slice(0, 3)
                    .map((color: string, i: number) => (
                      <div
                        key={i}
                        style={{
                          background: `${color}22`,
                          borderColor: `${color}40`,
                        }}
                        className="w-[22px] h-[22px] rounded-full border flex items-center justify-center text-[8px] font-bold -ml-1.5 first:ml-0"
                      >
                        <span style={{ color }}>
                          {getInitials(team.manager)[0]}
                        </span>
                      </div>
                    ))}
                  <span className="text-[11px] text-[#504E4A] ml-2">
                    {team.members} members
                  </span>
                </div>

                <span className="text-[#2E2E2B]">•</span>

                <span className="text-[12px] text-[#6B6560]">
                  {team.department}
                </span>

                <span className="text-[#2E2E2B]">•</span>

                <span className="text-[12px] text-[#6B6560]">
                  {team.activeTasks} active tasks
                </span>
              </div>

              <button
                className="
                  h-[30px] px-3 rounded-[8px]
                  border border-[#2A2A27]
                  text-[#8A8780] text-[11px] font-medium
                  flex items-center gap-1.5
                  group-hover:border-[#363632] group-hover:text-[#C2BDB6]
                  transition-all duration-200
                "
              >
                View
                <ChevronRight size={12} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default EmployeeTeamList;
