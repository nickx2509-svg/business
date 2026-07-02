"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";

import TeamFilters from "./TeamFilters";
import TeamRow from "./TeamRow";
import TeamPanel from "./TeamPanel";
import AdminCreateTeamPanel from "./AdminCreateTeamPanel";
import { useTeams } from "../../../hook/useTeam";

function AdminTeamPage() {
  const {
    teams,
    createTeam,
    approveTeam,
    rejectTeam,

    department,
    departments,

    employees,
    managers,

    role,
    companyUsesDepartments,
  } = useTeams();

  console.log("PAGE ROLE,", role);

  const [openCreate, setOpenCreate] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<any>(null);
  const [openTeamPanel, setOpenTeamPanel] = useState(false);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const filteredTeams = useMemo(() => {
    return teams.filter((team) => {
      const val = search.toLowerCase();
      const matchesSearch =
        team.name?.toLowerCase().includes(val) ||
        team.manager?.toLowerCase().includes(val);
      const matchesFilter =
        filter === "All" ||
        (filter === "Healthy" && team.status === "Healthy") ||
        (filter === "Stable" && team.status === "Stable") ||
        (filter === "Needs Attention" && team.status === "Needs Attention") ||
        (filter === "Large Teams" && (team.memberCount || 0) >= 10);
      return matchesSearch && matchesFilter;
    });
  }, [teams, filter, search]);

  return (
    <div className="p-6">
      {/* ── HEADER ── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[32px] font-semibold text-[#F5F3EF]">
            All Workforce Teams
          </h1>
          <p className="text-[#7D7871] text-[14px] mt-2">
            Manage organizational execution and departments
          </p>
        </div>

        {/* button + anchored panel */}
        <div className="relative">
          <motion.button
            onClick={() => setOpenCreate((v) => !v)}
            whileTap={{ scale: 0.98 }}
            className="h-[44px] px-5 rounded-[16px] bg-[#B87B6A] text-[#20201E] text-[13px] font-semibold shadow-[0px_8px_24px_rgba(184,123,106,0.20)] hover:bg-[#C68B79] transition-all"
          >
            + Create Team
          </motion.button>

          <AdminCreateTeamPanel
            open={openCreate}
            onClose={() => setOpenCreate(false)}
            teams={teams}
            createTeam={createTeam}
            approveTeam={approveTeam}
            rejectTeam={rejectTeam}
            departments={departments}
            department={department}
            employees={employees}
            managers={managers}
            companyUsesDepartments={companyUsesDepartments}
            role={role}
          />
        </div>
      </div>

      {/* ── FILTERS ── */}
      <TeamFilters
        filter={filter}
        setFilter={setFilter}
        search={search}
        setSearch={setSearch}
      />

      {/* ── ROWS ── */}
      <div className="mt-8 flex flex-col gap-3">
        {filteredTeams.map((team) => (
          <TeamRow
            key={team._id}
            team={team}
            onClick={() => {
              setSelectedTeam(team);
              setOpenTeamPanel(true);
            }}
          />
        ))}
      </div>

      {/* ── EMPTY ── */}
      {filteredTeams.length === 0 && (
        <div className="mt-10 h-[140px] rounded-[24px] border border-[#242220] bg-[#1A1A18] flex items-center justify-center">
          <p className="text-[#4E4A45] text-[13px]">
            No teams match your filters
          </p>
        </div>
      )}

      {/* ── TEAM DETAIL PANEL ── */}
      <TeamPanel
        open={openTeamPanel}
        onClose={() => setOpenTeamPanel(false)}
        team={selectedTeam}
      />
    </div>
  );
}

export default AdminTeamPage;
