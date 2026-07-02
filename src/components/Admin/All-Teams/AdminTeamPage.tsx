"use client";

import { motion } from "framer-motion";

import { useMemo, useState } from "react";

import TeamFilters from "./TeamFilters";
import TeamRow from "./TeamRow";
import TeamPanel from "./TeamPanel";
import CreateTeamPanel from "./CreateTeamPanel";
import { useTeams } from "../../../hook/useTeam";

function AdminTeamPage() {
  const { teams, createTeam, approveTeam, rejectTeam } = useTeams();
  const [openCreate, setOpenCreate] = useState(false);

  const [selectedTeam, setSelectedTeam] = useState<any>(null);

  const [openTeamPanel, setOpenTeamPanel] = useState(false);

  const [filter, setFilter] = useState("All");

  const [search, setSearch] = useState("");

  // DUMMY DATA

  // FILTERED DATA

  const filteredTeams = useMemo(() => {
    return teams.filter((team) => {
      const value = search.toLowerCase();

      const matchesSearch =
        team.name?.toLowerCase().includes(value) ||
        team.manager?.toLowerCase().includes(value);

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
      {/* HEADER */}

      <div className="flex items-start justify-between">
        <div>
          <h1
            className="
          text-[32px]
          font-semibold
          text-[#F5F3EF]
        "
          >
            All Workforce Teams
          </h1>

          <p className="text-[#7D7871] text-[14px] mt-2">
            Manage organizational execution and departments
          </p>
        </div>

        {/* BUTTON */}

        <motion.button
          layoutId="create-team-panel"
          onClick={() => setOpenCreate(true)}
          whileTap={{ scale: 0.98 }}
          className="
        h-[48px]
        px-5

        rounded-[18px]

        bg-[#B87B6A]

        text-[#20201E]
        text-[14px]
        font-semibold

        shadow-[0px_10px_30px_rgba(184,123,106,0.22)]

        hover:bg-[#C68B79]

        transition-all
      "
        >
          + Create Team
        </motion.button>
      </div>

      {/* FILTERS */}

      <TeamFilters
        filter={filter}
        setFilter={setFilter}
        search={search}
        setSearch={setSearch}
      />

      {/* ROWS */}

      <div className="mt-10 flex flex-col gap-3">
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

      {/* EMPTY */}

      {filteredTeams.length === 0 && (
        <div
          className="
        mt-10

        h-[160px]

        rounded-[28px]

        border border-[#343431]

        bg-[#1F1F1D]

        flex items-center justify-center
      "
        >
          <p className="text-[#7D7871] text-[14px]">No teams found</p>
        </div>
      )}

      {/* CREATE PANEL */}

      <CreateTeamPanel
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        createTeam={createTeam}
        approveTeam={approveTeam}
        rejectTeam={rejectTeam}
        teams={teams}
      />

      {/* TEAM PANEL */}

      <TeamPanel
        open={openTeamPanel}
        onClose={() => setOpenTeamPanel(false)}
        team={selectedTeam}
      />
    </div>
  );
}

export default AdminTeamPage;
