"use client";

import React, { useState } from "react";

import InvitePanel from "./InvitePanel";
import PeopleRow from "./PeopleRow";
import PeopleFilters from "./PeopleFilter";
import PeoplePanel from "./PeoplePanel";

import { motion } from "framer-motion";

import type { Person } from "./PeopleRow";
import { Plus } from "lucide-react";
import { PEOPLE_DEFAULTS } from "./people-filter";
import { useAdminPeople } from "../../../hook/useAdminPeople";

function AdminPeople() {
  const { people, loading, error, refetch } = useAdminPeople();

  const [openInvite, setOpenInvite] = useState(false);

  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [openPanel, setOpenPanel] = useState(false);

  const [search, setSearch] = useState("");
  const [team, setTeam] = useState(PEOPLE_DEFAULTS.team);
  const [department, setDepartment] = useState(PEOPLE_DEFAULTS.department);
  const [status, setStatus] = useState(PEOPLE_DEFAULTS.status);
  const [role, setRole] = useState(PEOPLE_DEFAULTS.role);
  const [jobTitle, setJobTitle] = useState(PEOPLE_DEFAULTS.jobTitle);
  const [sort, setSort] = useState(PEOPLE_DEFAULTS.sort);

  function personTeamNames(person: Person): string[] {
    return person.role === "MANAGER"
      ? person.ownedTeams.map((t) => t.team)
      : person.teamAssignments.map((t) => t.team);
  }
  function personProjectNames(person: Person): string[] {
    return person.role === "MANAGER"
      ? person.ownedProjects.map((p) => p.project)
      : person.projectAssignments.map((p) => p.project);
  }

  const filteredPeople = people
    .filter((person: Person) => {
      const q = search.toLowerCase();

      const matchesSearch =
        !q ||
        person.name.toLowerCase().includes(q) ||
        person.email.toLowerCase().includes(q) ||
        (person.globalJobTitle ?? "").toLowerCase().includes(q) ||
        (person.department ?? "").toLowerCase().includes(q) ||
        personTeamNames(person).some((t) => t.toLowerCase().includes(q)) ||
        personProjectNames(person).some((p) => p.toLowerCase().includes(q));

      const matchesTeam =
        team === PEOPLE_DEFAULTS.team || personTeamNames(person).includes(team);

      const matchesDepartment =
        department === PEOPLE_DEFAULTS.department ||
        person.department === department;

      const matchesStatus =
        status === PEOPLE_DEFAULTS.status || person.status === status;

      const matchesRole =
        role === PEOPLE_DEFAULTS.role || person.role === role.toUpperCase();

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
    .sort((a: Person, b: Person) => {
      switch (sort) {
        case "Name (A-Z)":
          return a.name.localeCompare(b.name);
        case "Name (Z-A)":
          return b.name.localeCompare(a.name);
        case "Highest Productivity":
          return b.productivity - a.productivity;
        case "Most Active":
          return b.workload - a.workload;
        case "Managers First":
          return a.role === b.role ? 0 : a.role === "MANAGER" ? -1 : 1;
        default:
          return 0;
      }
    });

  const totalPeople = people.length;
  const managersCount = people.filter((p) => p.role === "MANAGER").length;
  const activeToday = people.filter(
    (p) => p.status?.toUpperCase() === "ACTIVE",
  ).length;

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

        <motion.button
          layoutId="invite-box"
          onClick={() => setOpenInvite(true)}
          whileTap={{ scale: 0.98 }}
          className="
            h-[44px] px-5 rounded-[14px]
            border border-[rgba(109,178,248,0.18)]
            bg-[rgba(109,178,248,0.10)]
            text-[#8ABEF5] text-[13px] font-medium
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
          mt-9 rounded-[18px] border border-[#2E2E2B] bg-[#232320]
          px-5 py-4 flex items-center gap-8 flex-wrap
        "
      >
        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#8ABEF5]" />
          <span className="text-[13px] text-[#77726B]">
            Total People
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {totalPeople}
            </span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#73D29F]" />
          <span className="text-[13px] text-[#77726B]">
            Active Today
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {activeToday}
            </span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#B996FF]" />
          <span className="text-[13px] text-[#77726B]">
            Managers
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {managersCount}
            </span>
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

      {/* ERROR */}
      {error && (
        <div className="mt-6 rounded-[16px] border border-[#3A2320] bg-[#241A19] px-5 py-3">
          <p className="text-[13px] text-[#C97B76]">{error}</p>
        </div>
      )}

      {/* LOADING */}
      {loading ? (
        <div className="mt-10 h-[160px] rounded-[24px] border border-[#242220] bg-[#1A1A18] flex items-center justify-center">
          <p className="text-[#7D7871] text-[14px]">Loading people…</p>
        </div>
      ) : (
        <div className="mt-10">
          <PeopleRow
            people={filteredPeople}
            onSelectPerson={(person) => {
              setSelectedPerson(person);
              setOpenPanel(true);
            }}
          />
        </div>
      )}

      <InvitePanel
        open={openInvite}
        onClose={() => {
          setOpenInvite(false);
          refetch();
        }}
      />

      <PeoplePanel
        open={openPanel}
        onClose={() => setOpenPanel(false)}
        person={selectedPerson}
      />
    </div>
  );
}

export default AdminPeople;
