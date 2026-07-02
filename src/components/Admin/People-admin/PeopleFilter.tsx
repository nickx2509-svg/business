"use client";

import { Search } from "lucide-react";

type Props = {
  filter: string;

  setFilter: (value: string) => void;

  search: string;

  setSearch: (value: string) => void;
};

const filters = [
  "All",
  "Employees",
  "Managers",
  "Admin",
  "Active",
  "Offline",
  "In Focus",
  "Blocked",
];

function PeopleFilters({ filter, setFilter, search, setSearch }: Props) {
  return (
    <div
      className="
        mt-8
        flex items-center justify-between
        gap-5
        flex-wrap
      "
    >
      {/* FILTER PILLS */}

      <div className="flex items-center gap-2 flex-wrap">
        {filters.map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`
              h-[38px]
              px-4
              rounded-full
              text-[13px]
              font-medium
              transition-all

              ${
                filter === item
                  ? "bg-[rgba(91,147,163,0.16)] border border-[rgba(91,147,163,0.24)] text-[#C7EAF5]"
                  : "bg-[#2A2A27] text-[#A19B94] hover:bg-[#343431] hover:text-[#F5F3EF]"
              }
            `}
          >
            {item}
          </button>
        ))}
      </div>

      {/* SEARCH */}

      <div className="relative">
        <Search
          size={14}
          className="
            absolute
            left-3
            top-1/2
            -translate-y-1/2
            text-[#6B6761]
          "
        />

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search people..."
          className="
            w-[240px]
            h-[42px]

            rounded-[14px]

            bg-[#262624]

            border border-[#343431]

            pl-9
            pr-4

            text-[13px]
            text-[#F5F3EF]

            outline-none

        focus:border-[#5B93A3]

            transition-all
          "
        />
      </div>
    </div>
  );
}

export default PeopleFilters;
