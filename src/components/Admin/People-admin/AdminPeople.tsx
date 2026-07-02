"use client";

import React, { useState } from "react";

import InvitePanel from "./InvitePanel";
import PeopleRow from "./PeopleRow";
import PeopleFilters from "./PeopleFilter";
import PeoplePanel from "./PeoplePanel";

import { motion } from "framer-motion";

import { useWorkforce } from "../../../hook/useWorkforce";

function AdminPeople() {
  // WORKFORCE API
  const { workforce, loading, error } = useWorkforce();

  // INVITE PANEL
  const [openInvite, setOpenInvite] = useState(false);

  // FILTERS
  const [filter, setFilter] = useState("All");

  const [search, setSearch] = useState("");

  // PEOPLE PANEL
  const [selectedPerson, setSelectedPerson] = useState<any>(null);

  const [openPanel, setOpenPanel] = useState(false);

  // FILTERED PEOPLE
  const filteredPeople = workforce.filter((person: any) => {
    // SEARCH
    const searchValue = search.toLowerCase();

    const matchesSearch =
      person.name?.toLowerCase().includes(searchValue) ||
      person.email?.toLowerCase().includes(searchValue) ||
      person.role?.toLowerCase().includes(searchValue);

    // FILTERS
    const matchesFilter =
      filter === "All" ||
      (filter === "Employees" && person.role === "EMPLOYEE") ||
      (filter === "Managers" && person.role === "MANAGER") ||
      (filter === "Admin" && person.role === "ADMIN") ||
      (filter === "Active" && person.active) ||
      (filter === "Offline" && !person.active) ||
      (filter === "In Focus" && person.currentTaskStatus === "IN_FOCUS") ||
      (filter === "Blocked" && person.blockedTasks > 0);

    return matchesSearch && matchesFilter;
  });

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
            Your Workforce
          </h1>

          <p className="text-[#7D7871] text-[14px] mt-2">
            Manage workforce, roles, activity and live operations.
          </p>
        </div>

        {/* INVITE BUTTON */}

        <motion.button
          layoutId="invite-box"
          onClick={() => setOpenInvite(true)}
          whileTap={{ scale: 0.98 }}
          className="
            h-[46px]
            px-5
            rounded-[16px]

            bg-[#6DB2F8]

            text-[#F5F3EF]
            font-medium

            shadow-[0px_10px_30px_rgba(105, 181, 247, 0.28)]

            hover:bg-[#4497ea]

            transition-all
          "
        >
          + Invite People
        </motion.button>
      </div>

      {/* FILTERS */}

      <PeopleFilters
        filter={filter}
        setFilter={setFilter}
        search={search}
        setSearch={setSearch}
      />

      {/* LOADING */}

      {loading && (
        <div className="mt-10 text-[#7D7871]">Loading workforce...</div>
      )}

      {/* ERROR */}

      {error && <div className="mt-10 text-[#E86060]">{error}</div>}

      {/* PEOPLE LIST */}

      {!loading && !error && (
        <div className="mt-10 flex flex-col gap-3">
          {filteredPeople.map((person: any) => (
            <PeopleRow
              key={person._id}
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
