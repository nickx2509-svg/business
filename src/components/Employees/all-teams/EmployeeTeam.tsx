"use client";
import { Plus, Users } from "lucide-react";
import React, { useState } from "react";
import EmployeeTeamFilter from "./EmployeeTeamFilter";

import EmployeeTeamList from "./EmployeeTeamList";
import EmployeeTeamDrawer from "./EmployeeTeamDrawer";
import { useTeams } from "../../../hook/employee/team/useTeams";

function EmployeeTeam() {
  const [teamStatus, setTeamStatus] = useState("All Status");
  const [manager, setManager] = useState("All Managers");
  const [role, setRole] = useState("All Role");
  const [sort, setSort] = useState("Sort By");
  const [search, setSearch] = useState("");
  const [selectedTeam, setSelectedTeam] = useState<any>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { teams } = useTeams();
  return (
    <div className="p-3">
      <div className="flex items-start justify-between mb-8">
        {/* LEFT */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-[6px] h-[6px] rounded-full bg-[#6DB2F8]" />

            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#504E4A]">
              Team Workspace
            </span>
          </div>

          <h1 className="font-heading text-[28px] font-semibold text-[#F5F3EF] tracking-[-0.025em] leading-tight">
            My Teams
          </h1>

          <p className="text-[13px] text-[#6B6660] mt-2 font-sans max-w-[760px] leading-6">
            Explore the teams you belong to, collaborate with teammates, follow
            shared projects, stay aligned with your manager, and keep track of
            team execution.
          </p>
        </div>

        {/* RIGHT */}
        <button
          className="
      h-[44px]
      px-5

      rounded-[14px]

      border border-[rgba(109,178,248,0.18)]
      bg-[rgba(109,178,248,0.10)]

      text-[#8ABEF5]

      text-[13px]
      font-medium

      flex items-center gap-2

      hover:bg-[rgba(109,178,248,0.15)]
      hover:border-[rgba(109,178,248,0.26)]

      transition-all duration-200
    "
        >
          <Users size={15} />
          Team Directory
        </button>
      </div>
      <div
        className="
    mt-6
    rounded-[18px]
    border border-[#2E2E2B]
    bg-[#232320]
    px-5
    py-4

    flex
    items-center
    gap-8
    flex-wrap
  "
      >
        {/* MY TEAMS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#8ABEF5]" />

          <span className="text-[13px] text-[#77726B]">
            My Teams
            <span className="ml-2 text-[#F5F3EF] font-semibold">2</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* PROJECTS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#73D29F]" />

          <span className="text-[13px] text-[#77726B]">
            Projects
            <span className="ml-2 text-[#F5F3EF] font-semibold">5</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* TEAM MEMBERS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#B996FF]" />

          <span className="text-[13px] text-[#77726B]">
            Team Members
            <span className="ml-2 text-[#F5F3EF] font-semibold">27</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* MY TASKS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#F0B85A]" />

          <span className="text-[13px] text-[#77726B]">
            My Active Tasks
            <span className="ml-2 text-[#F5F3EF] font-semibold">8</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* MANAGERS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#B9B2AA]" />

          <span className="text-[13px] text-[#77726B]">
            Managers
            <span className="ml-2 text-[#F5F3EF] font-semibold">2</span>
          </span>
        </div>
      </div>
      <div className="mt-7">
        <EmployeeTeamFilter
          teamStatus={teamStatus}
          setTeamStatus={setTeamStatus}
          manager={manager}
          setManager={setManager}
          sort={sort}
          setSort={setSort}
          search={search}
          setSearch={setSearch}
          role={role}
          setRole={setRole}
        />
      </div>
      <div className="mt-7">
        <EmployeeTeamList
          teams={teams}
          search={search}
          teamStatus={teamStatus}
          sort={sort}
          onSelectTeam={(team) => {
            setSelectedTeam(team);
            setDrawerOpen(true);
          }}
        />
      </div>
      <EmployeeTeamDrawer
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setSelectedTeam(null);
        }}
        team={selectedTeam}
      />
    </div>
  );
}

export default EmployeeTeam;
