"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";

import TeamFilters from "./TeamFilters";
import TeamRow from "./TeamRow";
import TeamPanel from "./TeamPanel";
import AdminCreateTeamPanel from "./AdminCreateTeamPanel";
import { useTeams } from "../../../hook/useTeam";
import { Plus } from "lucide-react";
import { TEAM_DEFAULTS, teamDummyData } from "./filter-team.data";

function AdminTeamPage() {
  const {
    createTeam,
    approveTeam,
    rejectTeam,
    companyUsesDepartments,
    role,
    department: dep,
    employees,
    managers,
    teams,
  } = useTeams();

  console.log("Team created successfully:", teams);

  const [openCreate, setOpenCreate] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<any>(null);
  const [openTeamPanel, setOpenTeamPanel] = useState(false);
  const [department, setDepartment] = useState(TEAM_DEFAULTS.department);

  const [manager, setManager] = useState(TEAM_DEFAULTS.manager);

  const [status, setStatus] = useState(TEAM_DEFAULTS.status);

  const [project, setProject] = useState(TEAM_DEFAULTS.project);

  const [sort, setSort] = useState(TEAM_DEFAULTS.sort);

  const [search, setSearch] = useState("");

  const filteredTeams = useMemo(() => {
    let result = [...teams];

    // Search

    if (search.trim()) {
      const value = search.toLowerCase();

      result = result.filter(
        (team) =>
          team.name.toLowerCase().includes(value) ||
          team.manager.toLowerCase().includes(value),
      );
    }

    // Department

    if (department !== TEAM_DEFAULTS.department) {
      result = result.filter((team) => team.department === department);
    }

    // Manager

    if (manager !== TEAM_DEFAULTS.manager) {
      result = result.filter((team) => team.manager === manager);
    }

    // Status

    if (status !== TEAM_DEFAULTS.status) {
      result = result.filter(
        (team) => team.status.toUpperCase() === status.toUpperCase(),
      );
    }

    // Project

    if (project !== TEAM_DEFAULTS.project) {
      result = result.filter((team) => team.projects > 0);
    }

    // Sort...

    return result;
  }, [teams, search, department, manager, status, project, sort]);

  return (
    <div className="p-6">
      {/* ── HEADER ── */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-[6px] h-[6px] rounded-full bg-[#6DB2F8]" />

            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#504E4A]">
              WORKFORCE MANAGEMENT
            </span>
          </div>

          <h1 className="font-heading text-[28px] font-semibold text-[#F5F3EF] tracking-[-0.025em] leading-tight">
            Team Workforce
          </h1>

          <p className="text-[13px] text-[#504E4A] mt-2 font-sans">
            Create, organize and manage cross-functional teams. Teams coordinate
            employees, projects and execution across the organization.
          </p>
        </div>

        <button
          onClick={() => setOpenCreate(true)}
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
          New Team
        </button>
      </div>

      <div
        className="
    mt-8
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
        {/* DEPARTMENTS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#C8A977]" />

          <span className="text-[13px] text-[#77726B]">
            Total Teams
            <span className="ml-2 text-[#F5F3EF] font-semibold">8</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* EMPLOYEES */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#73D29F]" />

          <span className="text-[13px] text-[#77726B]">
            Employees
            <span className="ml-2 text-[#F5F3EF] font-semibold">126</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* TEAMS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#8ABEF5]" />

          <span className="text-[13px] text-[#77726B]">
            Total Projects
            <span className="ml-2 text-[#F5F3EF] font-semibold">21</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* MANAGERS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#B996FF]" />

          <span className="text-[13px] text-[#77726B]">
            Managers
            <span className="ml-2 text-[#F5F3EF] font-semibold">18</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* ARCHIVED */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#F0B85A]" />

          <span className="text-[13px] text-[#77726B]">
            Total Department
            <span className="ml-2 text-[#F5F3EF] font-semibold">2</span>
          </span>
        </div>
      </div>

      {/* ── FILTERS ── */}
      <div className="mt-8">
        <TeamFilters
          search={search}
          setSearch={setSearch}
          department={department}
          setDepartment={setDepartment}
          manager={manager}
          setManager={setManager}
          status={status}
          setStatus={setStatus}
          project={project}
          setProject={setProject}
          sort={sort}
          setSort={setSort}
        />
      </div>

      {/* ── ROWS ── */}
      <div className="mt-8 flex flex-col gap-3">
        {filteredTeams.map((team) => (
          <TeamRow
            key={team.id}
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

      <AdminCreateTeamPanel
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        teams={teams}
        createTeam={createTeam}
        approveTeam={approveTeam}
        rejectTeam={rejectTeam}
        departments={dep}
        department={department}
        employees={employees}
        managers={managers}
        companyUsesDepartments={companyUsesDepartments}
        role={role}
      />
    </div>
  );
}

export default AdminTeamPage;
