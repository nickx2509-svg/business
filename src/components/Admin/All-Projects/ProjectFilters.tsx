"use client";

import { useEffect, useRef, useState } from "react";
import {
  PROJECT_DEFAULTS,
  PROJECT_PILL_COLORS,
  PROJECT_ROW_COLORS,
  projectDepartmentOptions,
  projectManagerOptions,
  projectPriorityOptions,
  projectSortOptions,
  projectStatusOptions,
  projectTeamOptions,
} from "./filter-project.data";
import { Search } from "lucide-react";
import FilterDropdown from "./FilterDropdown";

type Props = {
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;

  status: string;
  setStatus: React.Dispatch<React.SetStateAction<string>>;

  department: string;
  setDepartment: React.Dispatch<React.SetStateAction<string>>;

  team: string;
  setTeam: React.Dispatch<React.SetStateAction<string>>;

  manager: string;
  setManager: React.Dispatch<React.SetStateAction<string>>;

  priority: string;
  setPriority: React.Dispatch<React.SetStateAction<string>>;

  sort: string;
  setSort: React.Dispatch<React.SetStateAction<string>>;
};

function ProjectFilters({
  search,
  setSearch,

  status,
  setStatus,

  department,
  setDepartment,

  team,
  setTeam,

  manager,
  setManager,

  priority,
  setPriority,

  sort,
  setSort,
}: Props) {
  const [open, setOpen] = useState<
    null | "department" | "manager" | "status" | "sort" | "priority" | "team"
  >(null);

  function toggleDropdown(
    name: "department" | "manager" | "status" | "sort" | "priority" | "team",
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

  function selectPriority(value: string) {
    setPriority(value);
    setOpen(null);
  }

  function selectSort(value: string) {
    setSort(value);
    setOpen(null);
  }

  function selectTeam(value: string) {
    setTeam(value);
    setOpen(null);
  }

  const hasFilters =
    department !== PROJECT_DEFAULTS.department ||
    manager !== PROJECT_DEFAULTS.manager ||
    status !== PROJECT_DEFAULTS.status ||
    team !== PROJECT_DEFAULTS.team ||
    sort !== PROJECT_DEFAULTS.sort ||
    priority !== PROJECT_DEFAULTS.priority;

  function clearFilters() {
    setDepartment(PROJECT_DEFAULTS.department);
    setManager(PROJECT_DEFAULTS.manager);
    setStatus(PROJECT_DEFAULTS.status);
    setTeam(PROJECT_DEFAULTS.team);
    setSort(PROJECT_DEFAULTS.sort);
    setPriority(PROJECT_DEFAULTS.priority);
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

      <div className="flex items-center gap-3 flex-wrap">
        {/* STATUS */}
        <FilterDropdown
          label={status}
          open={open === "status"}
          onToggle={() => toggleDropdown("status")}
          onSelect={selectStatus}
          defaultValue={PROJECT_DEFAULTS.status}
          options={projectStatusOptions}
          pill={PROJECT_PILL_COLORS.status}
          row={PROJECT_ROW_COLORS.status}
        />

        {/* DEPARTMENT */}
        <FilterDropdown
          label={department}
          open={open === "department"}
          onToggle={() => toggleDropdown("department")}
          onSelect={selectDepartment}
          defaultValue={PROJECT_DEFAULTS.department}
          options={projectDepartmentOptions}
          pill={PROJECT_PILL_COLORS.department}
          row={PROJECT_ROW_COLORS.department}
        />

        {/* TEAM */}
        <FilterDropdown
          label={team}
          open={open === "team"}
          onToggle={() => toggleDropdown("team")}
          onSelect={selectTeam}
          defaultValue={PROJECT_DEFAULTS.team}
          options={projectTeamOptions}
          pill={PROJECT_PILL_COLORS.team}
          row={PROJECT_ROW_COLORS.team}
        />

        {/* MANAGER */}
        <FilterDropdown
          label={manager}
          open={open === "manager"}
          onToggle={() => toggleDropdown("manager")}
          onSelect={selectManager}
          defaultValue={PROJECT_DEFAULTS.manager}
          options={projectManagerOptions}
          pill={PROJECT_PILL_COLORS.manager}
          row={PROJECT_ROW_COLORS.manager}
        />

        {/* PRIORITY */}
        <FilterDropdown
          label={priority}
          open={open === "priority"}
          onToggle={() => toggleDropdown("priority")}
          onSelect={selectPriority}
          defaultValue={PROJECT_DEFAULTS.priority}
          options={projectPriorityOptions}
          pill={PROJECT_PILL_COLORS.priority}
          row={PROJECT_ROW_COLORS.priority}
        />

        {/* SORT */}
        <FilterDropdown
          label={sort}
          open={open === "sort"}
          onToggle={() => toggleDropdown("sort")}
          onSelect={selectSort}
          defaultValue={PROJECT_DEFAULTS.sort}
          options={projectSortOptions}
          pill={PROJECT_PILL_COLORS.sort}
          row={PROJECT_ROW_COLORS.sort}
        />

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
          text-[#74706A]
        "
        />

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects..."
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
          hover:border-[rgba(147,183,227,0.30)]
          focus:border-[#93B7E3]
          transition-all
        "
        />
      </div>
    </div>
  );
}

export default ProjectFilters;
