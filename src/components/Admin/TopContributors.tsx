"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import TopContributorsTable from "./TopContributorsTable";

function TopContributors() {
  const [employeeOpen, setEmployeeOpen] = useState(false);
  const [teamOpen, setTeamOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [employeeFilter, setEmployeeFilter] = useState("Tasks Done");
  const [teamFilter, setTeamFilter] = useState("Completion");
  console.log("EMPLOYEE FILTER:", employeeFilter);

  return (
    <>
      <div className="text-[28px] text-[#F5F3EF] font-heading font-medium">
        Top Contributors
      </div>

      <div className="grid grid-cols-2 gap-5 mt-8">
        {/* TOP EMPLOYEES */}

        <div
          ref={dropdownRef}
          className="h-[340px] rounded-2xl border border-default bg-[#272724] p-5 relative"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg">
              Top Employees ({employeeFilter})
            </h2>

            <button
              onClick={() => {
                setEmployeeOpen(!employeeOpen);
                setTeamOpen(false);
              }}
              className="
                h-8
                w-8
                rounded-lg
                hover:bg-[#171714]
                flex
                items-center
                justify-center
                transition
              "
            >
              <ChevronDown size={16} />
            </button>
          </div>

          {employeeOpen && (
            <div
              className="
                 absolute
            top-12
            right-5
            w-40
            bg-[#1E1E1E]
            border
            border-default
            rounded-xl
            overflow-hidden
            z-50
              "
            >
              <button
                onClick={() => {
                  setEmployeeFilter("Tasks Done");
                  setEmployeeOpen(false);
                }}
                className="w-full px-4 py-3 text-left hover:bg-[#438BF7] transition"
              >
                Tasks Done
              </button>

              <button
                onClick={() => {
                  console.log("CLICKED FOCUS");
                  setEmployeeFilter("Focus Time");
                  setEmployeeOpen(false);
                }}
                className="w-full px-4 py-3 text-left hover:bg-[#438BF7] transition"
              >
                Focus Time
              </button>

              <button
                onClick={() => {
                  setEmployeeFilter("Most Improved");
                  setEmployeeOpen(false);
                }}
                className="w-full px-4 py-3 text-left hover:bg-[#438BF7] transition"
              >
                Most Improved
              </button>
            </div>
          )}
          <TopContributorsTable type="employee" filter={employeeFilter} />
        </div>

        {/* TOP TEAMS */}

        <div
          ref={dropdownRef}
          className="h-[340px] rounded-2xl border border-default bg-[#272724] p-5 relative"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg">Top Teams ({teamFilter})</h2>

            <button
              onClick={() => {
                setTeamOpen(!teamOpen);
                setEmployeeOpen(false);
              }}
              className="
                h-8
                w-8
                rounded-lg
                hover:bg-[#171714]
                flex
                items-center
                justify-center
                transition
              "
            >
              <ChevronDown size={16} />
            </button>
          </div>
          {teamOpen && (
            <div
              className="
      absolute
      top-12
      right-5
      w-40
      bg-[#1E1E1E]
      border
      border-default
      rounded-xl
      overflow-hidden
      z-50
    "
            >
              <button
                onClick={() => {
                  setTeamFilter("Completion");
                  setTeamOpen(false);
                }}
                className="w-full px-4 py-3 text-left hover:bg-[#438BF7] transition"
              >
                Completion
              </button>

              <button
                onClick={() => {
                  setTeamFilter("Tasks Done");
                  setTeamOpen(false);
                }}
                className="w-full px-4 py-3 text-left hover:bg-[#438BF7] transition"
              >
                Tasks Done
              </button>
            </div>
          )}
          <TopContributorsTable type="team" filter={teamFilter} />
        </div>
      </div>
    </>
  );
}

export default TopContributors;
