"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import UpcomingDeadlineTable from "./UpcomingDeadlineTable";
function UpcomingDeadlineCard() {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("Employee");

  return (
    <div className="h-[600px] rounded-2xl border border-default bg-[#272724] p-6 relative">
      <div className="flex items-center justify-between">
        <h2 className="text-[24px] font-heading">
          Upcoming Deadlines ({filter})
        </h2>

        <button
          onClick={() => setOpen(!open)}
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

      {open && (
        <div
          className="
            absolute
            top-16
            right-6
            w-36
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
              setFilter("Employee");
              setOpen(false);
            }}
            className="
              w-full
              px-4
              py-3
              text-left
              hover:bg-[#438BF7]
              transition
            "
          >
            Employee
          </button>

          <button
            onClick={() => {
              setFilter("Team");
              setOpen(false);
            }}
            className="
              w-full
              px-4
              py-3
              text-left
              hover:bg-[#438BF7]
              transition
            "
          >
            Team
          </button>
        </div>
      )}
      <UpcomingDeadlineTable filter={filter} />
    </div>
  );
}

export default UpcomingDeadlineCard;
