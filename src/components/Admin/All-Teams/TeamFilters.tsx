"use client";

import { motion } from "framer-motion";

type Props = {
  filter: string;
  setFilter: (value: string) => void;

  search: string;
  setSearch: (value: string) => void;
};

function TeamFilters({ filter, setFilter, search, setSearch }: Props) {
  const filters = [
    "All",
    "Healthy",
    "Stable",
    "Needs Attention",
    "Large Teams",
  ];

  return (
    <div className="mt-8 flex items-center justify-between gap-4">
      {/* FILTERS */}
      <div className="flex items-center gap-3 flex-wrap">
        {filters.map((item) => {
          const active = filter === item;

          return (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`
            h-[42px]
            px-4

            rounded-[14px]

            text-[13px]
            font-medium

            border

            transition-all duration-200

            ${
              active
                ? `
                  bg-[#B87B6A]
                  border-[#B87B6A]

                  text-[#1A1A18]

                  shadow-[0px_8px_24px_rgba(184,123,106,0.22)]
                `
                : `
                  bg-[#2A2A27]
                  border-[#343431]

                  text-[#8B8680]

                  hover:bg-[#31312D]
                  hover:text-[#D2CCC5]
                `
            }
          `}
            >
              {item}
            </button>
          );
        })}
      </div>
      {/* SEARCH */}
      <div className="w-[260px]">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search teams or managers..."
          className="
        w-full
        h-[46px]

        rounded-[16px]

        bg-[#262624]

        border border-[#343431]

        px-4

        text-[#F5F3EF]
        text-[13px]

        outline-none

        focus:border-[#B87B6A]

        transition-all
      "
        />
      </div>
    </div>
  );
}

export default TeamFilters;
