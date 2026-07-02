"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import ManagerTeamFilter from "./ManagerTeamFilter";
import ManagerTeamList from "./ManagerTeamList";
import ManagerTeamDrawer from "./ManagerTeamDrawer";
import CreateTeamPanel from "./CreateTeamPanel";
import { useTeamGet } from "../../../hook/manager/all-teams/useTeamGet";

function ManagerTeamPage() {
  const [statusFilter, setStatusFilter] = useState("All Status");

  const [healthFilter, setHealthFilter] = useState("All Health");

  const [sizeFilter, setSizeFilter] = useState("All Sizes");

  const [search, setSearch] = useState("");
  const [sortFilter, setSortFilter] = useState("Sort By");

  const [selectedTeam, setSelectedTeam] = useState<any>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);

  const [activeTab, setActiveTab] = useState("overview");

  const [createOpen, setCreateOpen] = useState(false);
  const teamStats = {
    totalTeams: 8,
    activeTeams: 6,
    members: 42,
    pendingApproval: 2,
  };
  const { teams, loading, error, fetchTeams } = useTeamGet();

  return (
    <div className="p-3">
      {/* HEADER */}

      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-[6px] h-[6px] rounded-full bg-[#6DB2F8]" />

            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#504E4A]">
              Team Structure
            </span>
          </div>

          <h1 className="font-heading text-[28px] font-semibold text-[#F5F3EF] tracking-[-0.025em] leading-tight">
            Workforce Units
          </h1>

          <p className="text-[13px] text-[#504E4A] mt-2 font-sans">
            Organize teams, manage members and maintain operational ownership
            across the company.
          </p>
        </div>

        <button
          onClick={() => setCreateOpen(true)}
          className="
h-[42px]
px-5

rounded-[14px]

bg-[rgba(109,178,248,0.10)]
border border-[rgba(109,178,248,0.18)]

text-[#8ABEF5]

text-[13px]
font-medium

flex items-center gap-2

hover:bg-[rgba(109,178,248,0.14)]
hover:border-[rgba(109,178,248,0.26)]

transition-all
"
        >
          <Plus size={15} />
          Create Team
        </button>
      </div>

      {/* OPERATIONS STRIP */}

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
        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#6DB2F8]" />

          <span className="text-[13px] text-[#77726B]">
            Total Teams
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {teamStats.totalTeams}
            </span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#52C48A]" />

          <span className="text-[13px] text-[#77726B]">
            Active Teams
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {teamStats.activeTeams}
            </span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#E8A030]" />

          <span className="text-[13px] text-[#77726B]">
            Members
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {teamStats.members}
            </span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#E86060]" />

          <span className="text-[13px] text-[#77726B]">
            Pending Approval
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {teamStats.pendingApproval}
            </span>
          </span>
        </div>
      </div>
      <div className="mt-7">
        <ManagerTeamFilter
          search={search}
          setSearch={setSearch}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          healthFilter={healthFilter}
          setHealthFilter={setHealthFilter}
          sizeFilter={sizeFilter}
          setSizeFilter={setSizeFilter}
          sortFilter={sortFilter}
          setSortFilter={setSortFilter}
        />
      </div>
      <ManagerTeamList
        teams={teams}
        search={search}
        statusFilter={statusFilter}
        healthFilter={healthFilter}
        sizeFilter={sizeFilter}
        sortFilter={sortFilter}
        onSelectTeam={(team) => {
          setSelectedTeam(team);
          setDrawerOpen(true);
        }}
      />

      <ManagerTeamDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        team={selectedTeam}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <CreateTeamPanel open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}

export default ManagerTeamPage;
