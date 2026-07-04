"use client";

import React, { useState } from "react";

import InvitePanel from "./InvitePanel";
import PeopleRow from "./PeopleRow";
import PeopleFilters from "./PeopleFilter";
import PeoplePanel from "./PeoplePanel";

import { motion } from "framer-motion";

import { useWorkforce, WorkforcePerson } from "../../../hook/useWorkforce";
import { Plus } from "lucide-react";
import { PEOPLE_DEFAULTS } from "./people-filter";

function AdminPeople() {
  // WORKFORCE API
  const { workforce, loading, error } = useWorkforce();

  // INVITE PANEL
  const [openInvite, setOpenInvite] = useState(false);

  // FILTERS

  // PEOPLE PANEL
  const [selectedPerson, setSelectedPerson] = useState<WorkforcePerson | null>(
    null,
  );
  const [openPanel, setOpenPanel] = useState(false);
  // ===============================
  // SEARCH
  // ===============================

  const [search, setSearch] = useState("");

  // ===============================
  // FILTERS
  // ===============================

  const [team, setTeam] = useState(PEOPLE_DEFAULTS.team);

  const [department, setDepartment] = useState(PEOPLE_DEFAULTS.department);

  const [status, setStatus] = useState(PEOPLE_DEFAULTS.status);

  const [role, setRole] = useState(PEOPLE_DEFAULTS.role);

  const [jobTitle, setJobTitle] = useState(PEOPLE_DEFAULTS.jobTitle);

  const [sort, setSort] = useState(PEOPLE_DEFAULTS.sort);

  const filteredPeople = workforce
    .filter((person: WorkforcePerson) => {
      // Search
      const q = search.toLowerCase();

     const matchesSearch =
  person.name.toLowerCase().includes(q) ||
  person.email.toLowerCase().includes(q) ||
  (person.globalJobTitle ?? "").toLowerCase().includes(q) ||
  (person.department ?? "").toLowerCase().includes(q) ||
  person.teams.some(t =>
    t.name.toLowerCase().includes(q)
  ) ||
  person.projects.some(p =>
    p.title.toLowerCase().includes(q)
  );

      // Team
      const matchesTeam =
        team === PEOPLE_DEFAULTS.team ||
        person.teams.some((t) => t.name === team);

      // Department
      const matchesDepartment =
        department === PEOPLE_DEFAULTS.department ||
        person.department === department;

      // Status
      const matchesStatus =
        status === PEOPLE_DEFAULTS.status || person.status === status;

      // Role
      const matchesRole =
        role === PEOPLE_DEFAULTS.role || person.role === role.toUpperCase();

      // Job Title
      const matchesJobTitle =
        jobTitle === PEOPLE_DEFAULTS.jobTitle ||
        person.globalJobTitle === jobTitle;

      return (
        matchesSearch &&
        matchesTeam &&
        matchesDepartment &&
        matchesStatus &&
        matchesRole &&
        matchesJobTitle
      );
    })
    .sort((a: WorkforcePerson, b: WorkforcePerson) => {
      switch (sort) {
        case "Name (A-Z)":
          return a.name.localeCompare(b.name);

        case "Name (Z-A)":
          return b.name.localeCompare(a.name);

        case "Highest Productivity":
          return b.productivity - a.productivity;

        case "Most Active":
          return b.workload - a.workload;

        case "Recently Joined":
          return (
            new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime()
          );

        default:
          return 0;
      }
    });

  return (
    <div className="p-6">
      {/* HEADER */}

      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-[6px] h-[6px] rounded-full bg-[#6DB2F8]" />

            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5F5B56]">
              Workforce Management
            </span>
          </div>
          <h1 className="font-heading text-[28px] font-semibold text-[#F5F3EF] tracking-[-0.025em] leading-tight">
            People Directory
          </h1>

          <p className="text-[#7D7871] text-[14px] mt-2">
            Manage employees, managers, invitations and workforce structure.
          </p>
        </div>

        {/* INVITE BUTTON */}

        <motion.button
          layoutId="invite-box"
          onClick={() => setOpenInvite(true)}
          whileTap={{ scale: 0.98 }}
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

            hover:bg-[rgba(109,178,248,0.14)]

            transition-all
          "
        >
          <Plus size={15} /> Invite People
        </motion.button>
      </div>

      <div
        className="
          mt-9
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
        {/* TOTAL PEOPLE */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#8ABEF5]" />

          <span className="text-[13px] text-[#77726B]">
            Total People
            <span className="ml-2 text-[#F5F3EF] font-semibold">148</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* ACTIVE */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#73D29F]" />

          <span className="text-[13px] text-[#77726B]">
            Active Today
            <span className="ml-2 text-[#F5F3EF] font-semibold">137</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* MANAGERS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#B996FF]" />

          <span className="text-[13px] text-[#77726B]">
            Managers
            <span className="ml-2 text-[#F5F3EF] font-semibold">12</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />
        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#E87B7B]" />

          <span className="text-[13px] text-[#77726B]">
            Pending Invites
            <span className="ml-2 text-[#F5F3EF] font-semibold">8</span>
          </span>
        </div>
        <div className="w-[1px] h-[18px] bg-[#343431]" />
        {/* NEEDS ATTENTION */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#E87B7B]" />

          <span className="text-[13px] text-[#77726B]">
            Total Departments
            <span className="ml-2 text-[#F5F3EF] font-semibold">6</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* ONLINE */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#F0B85A]" />

          <span className="text-[13px] text-[#77726B]">
            Total Teams
            <span className="ml-2 text-[#F5F3EF] font-semibold">21</span>
          </span>
        </div>
      </div>

      {/* FILTERS */}
      <div className="mt-9">
        <PeopleFilters
          search={search}
          setSearch={setSearch}
          team={team}
          setTeam={setTeam}
          department={department}
          setDepartment={setDepartment}
          status={status}
          setStatus={setStatus}
          role={role}
          setRole={setRole}
          jobTitle={jobTitle}
          setJobTitle={setJobTitle}
          sort={sort}
          setSort={setSort}
        />
      </div>

      {/* LOADING */}

      {loading && (
        <div className="mt-10 text-[#7D7871]">Loading workforce...</div>
      )}

      {/* ERROR */}

      {error && <div className="mt-10 text-[#E86060]">{error}</div>}

      {/* PEOPLE LIST */}

      {!loading && !error && (
        <div className="mt-10 flex flex-col gap-6">
          {filteredPeople.map((person: WorkforcePerson) => (
            <PeopleRow
              key={person.id}
              person={person}
              onClick={() => {
                setSelectedPerson(person);
                setOpenPanel(true);
              }}
            />
          ))}
        </div>
      )}

      {/* INVITE PANEL */}

      <InvitePanel open={openInvite} onClose={() => setOpenInvite(false)} />

      {/* PEOPLE PANEL */}

      <PeoplePanel
        open={openPanel}
        onClose={() => setOpenPanel(false)}
        person={selectedPerson}
      />
    </div>
  );
}

export default AdminPeople;
