"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";

import {
  departmentStatusOptions,
  departmentHeadOptions,
  departmentSortOptions,
} from "./filter-department.data";

type Props = {
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;

  status: string;
  setStatus: React.Dispatch<React.SetStateAction<string>>;

  head: string;
  setHead: React.Dispatch<React.SetStateAction<string>>;

  sort: string;
  setSort: React.Dispatch<React.SetStateAction<string>>;
};

function DepartmentFilter({
  search,
  setSearch,

  status,
  setStatus,

  head,
  setHead,

  sort,
  setSort,
}: Props) {
  const [open, setOpen] = useState<null | "status" | "head" | "sort">(null);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(null);
      }
    }

    window.addEventListener("mousedown", handleClickOutside);

    return () => {
      window.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  function toggleDropdown(name: "status" | "head" | "sort") {
    setOpen((prev) => (prev === name ? null : name));
  }

  function selectStatus(value: string) {
    setStatus(value);
    setOpen(null);
  }

  function selectHead(value: string) {
    setHead(value);
    setOpen(null);
  }

  function selectSort(value: string) {
    setSort(value);
    setOpen(null);
  }

  const hasFilters =
    status !== "All Status" || head !== "All Heads" || sort !== "Sort By";

  function clearFilters() {
    setStatus("All Status");
    setHead("All Heads");
    setSort("Sort By");
  }

  return (
    <div
      ref={dropdownRef}
      className="
    flex
    items-center
    justify-between
    gap-4
    flex-wrap
  "
    >
      {/* LEFT */}

      <div className="flex items-center gap-3 flex-wrap">
        {/* STATUS */}

        <div className="relative">
          <button
            onClick={() => toggleDropdown("status")}
            className={`
h-[46px]
px-6

rounded-[14px]

flex items-center gap-2

text-[13px]
font-medium

transition-all

${
  status !== "All Status"
    ? "bg-[rgba(109,178,248,0.12)] border border-[rgba(109,178,248,0.28)] text-[#8ABEF5]"
    : "bg-[#232320] border border-[#343431] text-[#CFC9C1] hover:bg-[#2A2A27] hover:border-[#4B4B46] hover:text-[#F5F3EF]"
}
`}
          >
            {status}

            <ChevronDown
              size={15}
              className={`
            transition-all duration-200
            ${open === "status" ? "rotate-180" : ""}
          `}
            />
          </button>

          {open === "status" && (
            <div
              className="
            absolute
            top-[50px]
            left-0

            w-[230px]

            rounded-[16px]

            border border-[#343431]

            bg-[#232320]

            overflow-hidden

            shadow-2xl

            z-50
          "
            >
              <button
                onClick={() => selectStatus("All Status")}
                className="
              w-full
              h-[42px]

              px-4

              flex items-center

              text-[13px]
              text-[#CFC9C1]

              hover:bg-[rgba(109,178,248,0.10)]
              hover:text-[#8ABEF5]

              transition-all
            "
              >
                All Status
              </button>

              {departmentStatusOptions.map((item) => (
                <button
                  key={item.label}
                  onClick={() => selectStatus(item.label)}
                  className="
                w-full
                h-[42px]

                px-4

                flex items-center

                text-[13px]
                text-[#CFC9C1]

                hover:bg-[rgba(109,178,248,0.10)]
                hover:text-[#8ABEF5]

                transition-all
              "
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* HEAD */}

        <div className="relative">
          <button
            onClick={() => toggleDropdown("head")}
            className={`
h-[46px]
px-6

rounded-[14px]

flex items-center gap-2

text-[13px]
font-medium

transition-all

${
  head !== "All Heads"
    ? "bg-[rgba(82,196,138,0.12)] border border-[rgba(82,196,138,0.28)] text-[#73D29F]"
    : "bg-[#232320] border border-[#343431] text-[#CFC9C1] hover:bg-[#2A2A27] hover:border-[#4B4B46] hover:text-[#F5F3EF]"
}
`}
          >
            {head}

            <ChevronDown
              size={15}
              className={`
            transition-all duration-200
            ${open === "head" ? "rotate-180" : ""}
          `}
            />
          </button>

          {open === "head" && (
            <div
              className="
            absolute
            top-[50px]
            left-0

            w-[240px]

            rounded-[16px]

            border border-[#343431]

            bg-[#232320]

            overflow-hidden

            shadow-2xl

            z-50
          "
            >
              <button
                onClick={() => selectHead("All Heads")}
                className="
w-full
h-[44px]

px-4

flex items-center

text-[13px]

text-[#CFC9C1]

transition-all

hover:bg-[rgba(82,196,138,0.10)]
hover:text-[#73D29F]
"
              >
                All Heads
              </button>

              {departmentHeadOptions.map((item) => (
                <button
                  key={item.label}
                  onClick={() => selectHead(item.label)}
                  className="
                w-full
                h-[42px]

                px-4

                flex items-center

                text-[13px]
                text-[#CFC9C1]

                hover:bg-[rgba(82,196,138,0.10)]
                hover:text-[#73D29F]

                transition-all
              "
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* SORT */}

        <div className="relative">
          <button
            onClick={() => toggleDropdown("sort")}
            className={`
h-[46px]
px-6

rounded-[14px]

flex items-center gap-2

text-[13px]
font-medium

transition-all

${
  sort !== "Sort By"
    ? "bg-[rgba(168,139,250,0.12)] border border-[rgba(168,139,250,0.28)] text-[#BDA5FF]"
    : "bg-[#232320] border border-[#343431] text-[#CFC9C1] hover:bg-[#2A2A27] hover:border-[#4B4B46] hover:text-[#F5F3EF]"
}
`}
          >
            {sort}

            <ChevronDown
              size={15}
              className={`
            transition-all duration-200
            ${open === "sort" ? "rotate-180" : ""}
          `}
            />
          </button>

          {open === "sort" && (
            <div
              className="
            absolute
            top-[50px]
            left-0

            w-[240px]

            rounded-[16px]

            border border-[#343431]

            bg-[#232320]

            overflow-hidden

            shadow-2xl

            z-50
          "
            >
              <button
                onClick={() => selectSort("Sort By")}
                className="
              w-full
              h-[42px]

              px-4

              flex items-center

              text-[13px]
              text-[#CFC9C1]

              hover:bg-[rgba(168,139,250,0.10)]
              hover:text-[#BDA5FF]

              transition-all
            "
              >
                Sort By
              </button>

              {departmentSortOptions.map((item) => (
                <button
                  key={item.label}
                  onClick={() => selectSort(item.label)}
                  className="
                w-full
                h-[42px]

                px-4

                flex items-center

                text-[13px]
                text-[#CFC9C1]

                hover:bg-[rgba(168,139,250,0.10)]
                hover:text-[#BDA5FF]

                transition-all
              "
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {hasFilters && (
          <button
            onClick={clearFilters}
            className="
      h-[42px]
      px-5

      rounded-[14px]

      border border-[rgba(232,96,96,0.20)]
      bg-[rgba(232,96,96,0.08)]

      text-[#E87B7B]
      text-[13px]
      font-medium

      hover:bg-[rgba(232,96,96,0.12)]
      hover:border-[rgba(232,96,96,0.30)]

      transition-all
    "
          >
            Clear Filters
          </button>
        )}
      </div>
      {/* SEARCH */}

      <div className="relative w-full max-w-[340px]">
        <Search
          size={16}
          className="
            absolute
            left-4
            top-1/2
            -translate-y-1/2

           
          "
        />

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search departments..."
          className="
            w-full
            h-[42px]

            pl-11
            pr-4

            rounded-[14px]

            bg-transparent

border border-transparent
            text-[#F5F3EF]
            placeholder:text-[#74706A]

            outline-none

            hover:border-[rgba(109,178,248,0.35)]

            focus:border-[#6DB2F8]

            transition-all
          "
        />
      </div>
    </div>
  );
}

export default DepartmentFilter;
