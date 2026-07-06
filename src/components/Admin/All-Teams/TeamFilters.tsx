"use client";

import { useEffect, useRef, useState } from "react";
import {
  TEAM_DEFAULTS,
  teamDepartmentOptions,
  teamManagerOptions,
  teamStatusOptions,
  teamProjectOptions,
  teamSortOptions,
  TEAM_PILL_COLORS,
} from "./filter-team.data";
import { ChevronDown, Search } from "lucide-react";

type Props = {
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;

  department: string;
  setDepartment: React.Dispatch<React.SetStateAction<string>>;

  manager: string;
  setManager: React.Dispatch<React.SetStateAction<string>>;

  status: string;
  setStatus: React.Dispatch<React.SetStateAction<string>>;

  project: string;
  setProject: React.Dispatch<React.SetStateAction<string>>;

  sort: string;
  setSort: React.Dispatch<React.SetStateAction<string>>;
};

function TeamFilters({
  search,
  setSearch,

  department,
  setDepartment,

  manager,
  setManager,

  status,
  setStatus,

  project,
  setProject,

  sort,
  setSort,
}: Props) {
  const [open, setOpen] = useState<
    null | "department" | "manager" | "status" | "project" | "sort"
  >(null);

  function toggleDropdown(
    name: "department" | "manager" | "status" | "project" | "sort",
  ) {
    setOpen((prev) => (prev === name ? null : name));
  }

  function selectDepartment(value: string) {
    setDepartment(value);
    setOpen(null);
  }

  function selectManager(value: string) {
    setManager(value);
    setOpen(null);
  }

  function selectStatus(value: string) {
    setStatus(value);
    setOpen(null);
  }

  function selectProject(value: string) {
    setProject(value);
    setOpen(null);
  }

  function selectSort(value: string) {
    setSort(value);
    setOpen(null);
  }

  const hasFilters =
    department !== TEAM_DEFAULTS.department ||
    manager !== TEAM_DEFAULTS.manager ||
    status !== TEAM_DEFAULTS.status ||
    project !== TEAM_DEFAULTS.project ||
    sort !== TEAM_DEFAULTS.sort;

  function clearFilters() {
    setDepartment(TEAM_DEFAULTS.department);
    setManager(TEAM_DEFAULTS.manager);
    setStatus(TEAM_DEFAULTS.status);
    setProject(TEAM_DEFAULTS.project);
    setSort(TEAM_DEFAULTS.sort);
  }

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

      <div className="flex items-center gap-2 flex-wrap">
        {/* STATUS */}

        <div className="relative">
          <button
            onClick={() => toggleDropdown("status")}
            style={
              status !== TEAM_DEFAULTS.status
                ? {
                    backgroundColor: TEAM_PILL_COLORS.status.bg,
                    borderColor: TEAM_PILL_COLORS.status.border,
                    color: TEAM_PILL_COLORS.status.text,
                  }
                : undefined
            }
            className={`
    h-[46px]
    px-4
    rounded-[14px]
    flex items-center gap-2
    text-[13px]
    font-medium
    transition-all
    border

    ${
      status === TEAM_DEFAULTS.status
        ? "bg-[#232320] border-[#343431] text-[#CFC9C1] hover:bg-[#2A2A27] hover:border-[#4B4B46] hover:text-[#F5F3EF]"
        : ""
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

              {teamStatusOptions.map((item) => (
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

        {/* Department */}
        <div className="relative">
          <button
            onClick={() => toggleDropdown("department")}
            style={
              department !== TEAM_DEFAULTS.department
                ? {
                    backgroundColor: TEAM_PILL_COLORS.department.bg,
                    borderColor: TEAM_PILL_COLORS.department.border,
                    color: TEAM_PILL_COLORS.department.text,
                  }
                : undefined
            }
            className={`
    h-[46px]
    px-6
    rounded-[14px]
    flex items-center gap-2
    text-[13px]
    font-medium
    transition-all
    border

    ${
      department === TEAM_DEFAULTS.department
        ? "bg-[#232320] border-[#343431] text-[#CFC9C1] hover:bg-[#2A2A27] hover:border-[#4B4B46] hover:text-[#F5F3EF]"
        : ""
    }
  `}
          >
            {department}

            <ChevronDown
              size={15}
              className={`
      transition-all duration-200
      ${open === "department" ? "rotate-180" : ""}
    `}
            />
          </button>

          {open === "department" && (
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
                onClick={() => selectDepartment("All Departments")}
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
                All Departments
              </button>

              {teamDepartmentOptions.map((item) => (
                <button
                  key={item.label}
                  onClick={() => selectDepartment(item.label)}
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

        <div className="relative">
          <button
            onClick={() => toggleDropdown("project")}
            style={
              project !== TEAM_DEFAULTS.project
                ? {
                    backgroundColor: TEAM_PILL_COLORS.project.bg,
                    borderColor: TEAM_PILL_COLORS.project.border,
                    color: TEAM_PILL_COLORS.project.text,
                  }
                : undefined
            }
            className={`
    h-[46px]
    px-6
    rounded-[14px]
    flex items-center gap-2
    text-[13px]
    font-medium
    transition-all
    border

    ${
      project === TEAM_DEFAULTS.project
        ? "bg-[#232320] border-[#343431] text-[#CFC9C1] hover:bg-[#2A2A27] hover:border-[#4B4B46] hover:text-[#F5F3EF]"
        : ""
    }
  `}
          >
            {project}

            <ChevronDown
              size={15}
              className={`
      transition-all duration-200
      ${open === "project" ? "rotate-180" : ""}
    `}
            />
          </button>

          {open === "project" && (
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
                onClick={() => selectProject("All Projects")}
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
                All Projects
              </button>

              {teamProjectOptions.map((item) => (
                <button
                  key={item.label}
                  onClick={() => selectProject(item.label)}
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

        {/* Manager */}
        <button
          onClick={() => toggleDropdown("manager")}
          style={
            manager !== TEAM_DEFAULTS.manager
              ? {
                  backgroundColor: TEAM_PILL_COLORS.manager.bg,
                  borderColor: TEAM_PILL_COLORS.manager.border,
                  color: TEAM_PILL_COLORS.manager.text,
                }
              : undefined
          }
          className={`
    h-[46px]
    px-6
    rounded-[14px]
    flex items-center gap-2
    text-[13px]
    font-medium
    transition-all
    border

    ${
      manager === TEAM_DEFAULTS.manager
        ? "bg-[#232320] border-[#343431] text-[#CFC9C1] hover:bg-[#2A2A27] hover:border-[#4B4B46] hover:text-[#F5F3EF]"
        : ""
    }
  `}
        >
          {manager}

          <ChevronDown
            size={15}
            className={`
      transition-all duration-200
      ${open === "manager" ? "rotate-180" : ""}
    `}
          />
        </button>

        {/* SORT */}

        <div className="relative">
          <button
            onClick={() => toggleDropdown("sort")}
            style={
              sort !== TEAM_DEFAULTS.sort
                ? {
                    backgroundColor: TEAM_PILL_COLORS.sort.bg,
                    borderColor: TEAM_PILL_COLORS.sort.border,
                    color: TEAM_PILL_COLORS.sort.text,
                  }
                : undefined
            }
            className={`
    h-[46px]
    px-6
    rounded-[14px]
    flex items-center gap-2
    text-[13px]
    font-medium
    transition-all
    border
    ${
      sort === TEAM_DEFAULTS.sort
        ? "bg-[#232320] border-[#343431] text-[#CFC9C1] hover:bg-[#2A2A27] hover:border-[#4B4B46] hover:text-[#F5F3EF]"
        : ""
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

              {teamSortOptions.map((item) => (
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

      <div className="relative flex-1 min-w-[220px] max-w-[320px]">
        {" "}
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

export default TeamFilters;
