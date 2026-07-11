"use client";

import { Plus } from "lucide-react";
import React, { useState } from "react";
import ManagerPeopleFilter from "./ManagerPeopleFilter";
import PeopleList from "./PeopleList";

import PeopleDrawer from "./PeopleDrawer";

import { useManagerPeople } from "../../../hook/manager/people/useManagerPeople";

function ManagerPeople() {
  const [team, setTeam] = useState("All Teams");
  const [project, setProject] = useState("All Projects");
  const [status, setStatus] = useState("All Status");
  const [activity, setActivity] = useState("All Activity");
  const [sort, setSort] = useState("Sort By");
  const [search, setSearch] = useState("");
  const [selectedPerson, setSelectedPerson] = useState<any>(null);
  const [openDrawer, setOpenDrawer] = useState(false);
  const { people } = useManagerPeople();
  return (
    <div className="p-3">
      {/* HEADER */}

      <div className="flex items-start justify-between mb-8">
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

          <p className="text-[13px] text-[#6F6A63] mt-2 font-sans max-w-[720px] leading-6">
            Manage your workforce, monitor employee activity, assign work,
            review project participation and collaborate across teams.
          </p>
        </div>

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

            hover:bg-[rgba(109,178,248,0.14)]

            transition-all
          "
        >
          <Plus size={15} />
          Request Member
        </button>
      </div>

      {/* QUICK STATS */}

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
        {/* TOTAL PEOPLE */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#8ABEF5]" />

          <span className="text-[13px] text-[#77726B]">
            Total People
            <span className="ml-2 text-[#F5F3EF] font-semibold">128</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* ACTIVE */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#73D29F]" />

          <span className="text-[13px] text-[#77726B]">
            Active Today
            <span className="ml-2 text-[#F5F3EF] font-semibold">97</span>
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

        {/* NEEDS ATTENTION */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#E87B7B]" />

          <span className="text-[13px] text-[#77726B]">
            Needs Attention
            <span className="ml-2 text-[#F5F3EF] font-semibold">6</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* ONLINE */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#F0B85A]" />

          <span className="text-[13px] text-[#77726B]">
            Online Now
            <span className="ml-2 text-[#F5F3EF] font-semibold">41</span>
          </span>
        </div>
      </div>
      <div className="mt-7">
        <ManagerPeopleFilter
          team={team}
          setTeam={setTeam}
          project={project}
          setProject={setProject}
          status={status}
          setStatus={setStatus}
          activity={activity}
          setActivity={setActivity}
          sort={sort}
          setSort={setSort}
          search={search}
          setSearch={setSearch}
        />
      </div>
      <div className="mt-6">
        <PeopleList
          search={search}
          team={team}
          project={project}
          status={status}
          activity={activity}
          sort={sort}
          people={people}
          onSelectPerson={(person) => {
            setSelectedPerson(person);
            setOpenDrawer(true);
          }}
        />
      </div>
      <PeopleDrawer
        open={openDrawer}
        onClose={() => setOpenDrawer(false)}
        person={selectedPerson}
      />
    </div>
  );
}

export default ManagerPeople;
