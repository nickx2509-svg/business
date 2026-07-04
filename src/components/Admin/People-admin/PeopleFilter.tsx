"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";

import {
  PEOPLE_DEFAULTS,
  PEOPLE_PILL_COLORS,
  PEOPLE_ROW_COLORS,
  peopleDepartmentOptions,
  peopleJobTitleOptions,
  peopleRoleOptions,
  peopleSortOptions,
  peopleStatusOptions,
  peopleTeamOptions,
} from "./people-filter";

interface Props {
  team: string;
  setTeam: React.Dispatch<React.SetStateAction<string>>;

  department: string;
  setDepartment: React.Dispatch<React.SetStateAction<string>>;

  status: string;
  setStatus: React.Dispatch<React.SetStateAction<string>>;

  role: string;
  setRole: React.Dispatch<React.SetStateAction<string>>;

  jobTitle: string;
  setJobTitle: React.Dispatch<React.SetStateAction<string>>;

  sort: string;
  setSort: React.Dispatch<React.SetStateAction<string>>;

  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
}

type DropdownType =
  | "team"
  | "department"
  | "status"
  | "role"
  | "sort"
  | "jobTitle"
  | null;

function PeopleFilter({
  team,
  setTeam,

  department,
  setDepartment,

  status,
  setStatus,

  role,
  setRole,

  jobTitle,
  setJobTitle,
  sort,
  setSort,

  search,
  setSearch,
}: Props) {
  const [open, setOpen] = useState<DropdownType>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(null);
      }
    }

    document.addEventListener("mousedown", handleClick);

    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const hasFilters =
    team !== PEOPLE_DEFAULTS.team ||
    department !== PEOPLE_DEFAULTS.department ||
    status !== PEOPLE_DEFAULTS.status ||
    role !== PEOPLE_DEFAULTS.role ||
    jobTitle !== PEOPLE_DEFAULTS.jobTitle ||
    sort !== PEOPLE_DEFAULTS.sort;

  function clearFilters() {
    setTeam(PEOPLE_DEFAULTS.team);
    setDepartment(PEOPLE_DEFAULTS.department);
    setStatus(PEOPLE_DEFAULTS.status);
    setRole(PEOPLE_DEFAULTS.role);
    setSort(PEOPLE_DEFAULTS.sort);
    setJobTitle(PEOPLE_DEFAULTS.jobTitle);
    setSearch("");
  }

  function Pill({
    label,
    active,
    colorKey,
    onClick,
  }: {
    label: string;
    active: boolean;
    colorKey: keyof typeof PEOPLE_PILL_COLORS;
    onClick: () => void;
  }) {
    const color = PEOPLE_PILL_COLORS[colorKey];

    return (
      <button
        onClick={onClick}
        style={
          active
            ? {
                background: color.bg,
                borderColor: color.border,
                color: color.text,
              }
            : {}
        }
        className="
          h-[40px]
          px-4
          rounded-[12px]
          border border-[#363632]
          bg-[#252522]
          text-[#8A8780]
          flex items-center gap-2
          transition-all
          hover:bg-[#20201E]
          hover:border-[#43433d]
        "
      >
        <span className="text-[13px] font-medium">{label}</span>

        <ChevronDown size={13} />
      </button>
    );
  }

  function Dropdown({ children }: { children: React.ReactNode }) {
    return (
      <div
        className="
          absolute
          top-[48px]
          left-0
          z-50
          min-w-[220px]
          rounded-[14px]
          border border-[#484844]
          bg-[#2A2A27]
          p-1.5
          shadow-[0px_18px_40px_rgba(0,0,0,0.7)]
        "
      >
        {children}
      </div>
    );
  }

  function Row({
    label,
    active,
    colorKey,
    onClick,
  }: {
    label: string;
    active: boolean;
    colorKey: keyof typeof PEOPLE_ROW_COLORS;
    onClick: () => void;
  }) {
    const color = PEOPLE_ROW_COLORS[colorKey];

    return (
      <button
        onClick={onClick}
        style={
          active
            ? {
                background: color.bg,
                color: color.text,
              }
            : {}
        }
        className="
          w-full
          h-[38px]
          px-3
          rounded-[8px]
          text-left
          text-[13px]
          text-[#BDB7AF]
          hover:bg-[#171714]
          transition-all
        "
      >
        {label}
      </button>
    );
  }
  return (
    <div ref={containerRef}>
      <div className="flex items-start justify-between gap-6">
        {" "}
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* TEAM */}
          <div className="relative">
            <Pill
              label={team}
              active={team !== PEOPLE_DEFAULTS.team}
              colorKey="team"
              onClick={() => setOpen(open === "team" ? null : "team")}
            />

            {open === "team" && (
              <Dropdown>
                <Row
                  label={PEOPLE_DEFAULTS.team}
                  active={team === PEOPLE_DEFAULTS.team}
                  colorKey="team"
                  onClick={() => {
                    setTeam(PEOPLE_DEFAULTS.team);
                    setOpen(null);
                  }}
                />

                {peopleTeamOptions.map((item) => (
                  <Row
                    key={item.label}
                    label={item.label}
                    active={team === item.label}
                    colorKey="team"
                    onClick={() => {
                      setTeam(item.label);
                      setOpen(null);
                    }}
                  />
                ))}
              </Dropdown>
            )}
          </div>
          {/* PROJECT */}
          <div className="relative">
            <Pill
              label={department}
              active={department !== PEOPLE_DEFAULTS.department}
              colorKey="department"
              onClick={() =>
                setOpen(open === "department" ? null : "department")
              }
            />

            {open === "department" && (
              <Dropdown>
                <Row
                  label={PEOPLE_DEFAULTS.department}
                  active={department === PEOPLE_DEFAULTS.department}
                  colorKey="department"
                  onClick={() => {
                    setDepartment(PEOPLE_DEFAULTS.department);
                    setOpen(null);
                  }}
                />

                {peopleDepartmentOptions.map((item) => (
                  <Row
                    key={item.label}
                    label={item.label}
                    active={department === item.label}
                    colorKey="department"
                    onClick={() => {
                      setDepartment(item.label);
                      setOpen(null);
                    }}
                  />
                ))}
              </Dropdown>
            )}
          </div>
          {/* STATUS */}
          <div className="relative">
            <Pill
              label={status}
              active={status !== PEOPLE_DEFAULTS.status}
              colorKey="status"
              onClick={() => setOpen(open === "status" ? null : "status")}
            />

            {open === "status" && (
              <Dropdown>
                <Row
                  label={PEOPLE_DEFAULTS.status}
                  active={status === PEOPLE_DEFAULTS.status}
                  colorKey="status"
                  onClick={() => {
                    setStatus(PEOPLE_DEFAULTS.status);
                    setOpen(null);
                  }}
                />

                {peopleStatusOptions.map((item) => (
                  <Row
                    key={item.label}
                    label={item.label}
                    active={status === item.label}
                    colorKey="status"
                    onClick={() => {
                      setStatus(item.label);
                      setOpen(null);
                    }}
                  />
                ))}
              </Dropdown>
            )}
          </div>
          {/* ACTIVITY */}
          <div className="relative">
            <Pill
              label={role}
              active={role !== PEOPLE_DEFAULTS.role}
              colorKey="role"
              onClick={() => setOpen(open === "role" ? null : "role")}
            />

            {open === "role" && (
              <Dropdown>
                <Row
                  label={PEOPLE_DEFAULTS.role}
                  active={role === PEOPLE_DEFAULTS.role}
                  colorKey="role"
                  onClick={() => {
                    setRole(PEOPLE_DEFAULTS.role);
                    setOpen(null);
                  }}
                />

                {peopleRoleOptions.map((item) => (
                  <Row
                    key={item.label}
                    label={item.label}
                    active={role === item.label}
                    colorKey="role"
                    onClick={() => {
                      setRole(item.label);
                      setOpen(null);
                    }}
                  />
                ))}
              </Dropdown>
            )}
          </div>
          {/* SORT */}
          <div className="relative">
            <Pill
              label={sort}
              active={sort !== PEOPLE_DEFAULTS.sort}
              colorKey="sort"
              onClick={() => setOpen(open === "sort" ? null : "sort")}
            />

            {open === "sort" && (
              <Dropdown>
                <Row
                  label={PEOPLE_DEFAULTS.sort}
                  active={sort === PEOPLE_DEFAULTS.sort}
                  colorKey="sort"
                  onClick={() => {
                    setSort(PEOPLE_DEFAULTS.sort);
                    setOpen(null);
                  }}
                />

                {peopleSortOptions.map((item) => (
                  <Row
                    key={item.label}
                    label={item.label}
                    active={sort === item.label}
                    colorKey="sort"
                    onClick={() => {
                      setSort(item.label);
                      setOpen(null);
                    }}
                  />
                ))}
              </Dropdown>
            )}
          </div>
          {/* Job Title */}
          <div className="relative">
            <Pill
              label={jobTitle}
              active={jobTitle !== PEOPLE_DEFAULTS.jobTitle}
              colorKey="jobTitle"
              onClick={() => setOpen(open === "jobTitle" ? null : "jobTitle")}
            />

            {open === "jobTitle" && (
              <Dropdown>
                <Row
                  label={PEOPLE_DEFAULTS.jobTitle}
                  active={jobTitle === PEOPLE_DEFAULTS.jobTitle}
                  colorKey="jobTitle"
                  onClick={() => {
                    setJobTitle(PEOPLE_DEFAULTS.jobTitle);
                    setOpen(null);
                  }}
                />

                {peopleJobTitleOptions.map((item: any) => (
                  <Row
                    key={item.label}
                    label={item.label}
                    active={jobTitle === item.label}
                    colorKey="jobTitle"
                    onClick={() => {
                      setJobTitle(item.label);
                      setOpen(null);
                    }}
                  />
                ))}
              </Dropdown>
            )}
          </div>
          {/* CLEAR */}
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="
              h-[40px]
              px-4
              rounded-[10px]
              text-[13px]
              text-[#8A8780]
              flex
              items-center
              gap-2
              hover:text-[#E87B7B]
              hover:bg-[rgba(232,123,123,0.08)]
              transition-all
            "
            >
              <X size={13} />
              Clear
            </button>
          )}
        </div>
        {/* SEARCH */}
        <div className="relative w-[300px] shrink-0">
          {" "}
          <Search
            size={13}
            className="
              absolute
              left-3
              top-1/2
              -translate-y-1/2
              text-[#5A5651]
            "
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search people..."
            className="
              h-[42px]
              w-full
              pl-10
              pr-3
              rounded-[12px]
              border
              border-[#363632]
              bg-[#262624]
              text-[#F5F3EF]
              text-[13px]
              placeholder:text-[#504E4A]
              outline-none
              focus:border-[#6DB2F8]
            "
          />
        </div>
      </div>
    </div>
  );
}

export default PeopleFilter;
