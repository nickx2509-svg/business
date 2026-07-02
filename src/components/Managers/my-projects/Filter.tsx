"use client";

import React, { useEffect, useRef, useState } from "react";
import { Search, ChevronDown, X } from "lucide-react";

import {
  PROJECT_DEFAULTS,
  PROJECT_PILL_COLORS,
  PROJECT_ROW_COLORS,
  projectStatusOptions,
  projectPriorityOptions,
  projectDepartmentOptions,
  projectSortOptions,
} from "./project-filter-data";

interface Props {
  statusFilter: string;
  setStatusFilter: React.Dispatch<React.SetStateAction<string>>;

  priorityFilter: string;
  setPriorityFilter: React.Dispatch<React.SetStateAction<string>>;

  departmentFilter: string;
  setDepartmentFilter: React.Dispatch<React.SetStateAction<string>>;

  sortFilter: string;
  setSortFilter: React.Dispatch<React.SetStateAction<string>>;

  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
}

type DropdownType = "status" | "priority" | "department" | "sort" | null;

function Filter({
  statusFilter,
  setStatusFilter,

  priorityFilter,
  setPriorityFilter,

  departmentFilter,
  setDepartmentFilter,

  sortFilter,
  setSortFilter,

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
    statusFilter !== PROJECT_DEFAULTS.status ||
    priorityFilter !== PROJECT_DEFAULTS.priority ||
    departmentFilter !== PROJECT_DEFAULTS.department ||
    sortFilter !== PROJECT_DEFAULTS.sort;

  function clearFilters() {
    setStatusFilter(PROJECT_DEFAULTS.status);
    setPriorityFilter(PROJECT_DEFAULTS.priority);
    setDepartmentFilter(PROJECT_DEFAULTS.department);
    setSortFilter(PROJECT_DEFAULTS.sort);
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
    colorKey: keyof typeof PROJECT_PILL_COLORS;
    onClick: () => void;
  }) {
    const color = PROJECT_PILL_COLORS[colorKey];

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
          hover:bg-[#2F2F2C]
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
    colorKey: keyof typeof PROJECT_ROW_COLORS;
    onClick: () => void;
  }) {
    const color = PROJECT_ROW_COLORS[colorKey];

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
          hover:bg-[#333330]
          transition-all
        "
      >
        {label}
      </button>
    );
  }

  return (
    <div ref={containerRef}>
      <div className="flex flex-wrap items-center gap-3">
        {/* STATUS */}
        <div className="relative">
          <Pill
            label={statusFilter}
            active={statusFilter !== PROJECT_DEFAULTS.status}
            colorKey="status"
            onClick={() => setOpen(open === "status" ? null : "status")}
          />

          {open === "status" && (
            <Dropdown>
              <Row
                label="All Status"
                active={statusFilter === PROJECT_DEFAULTS.status}
                colorKey="status"
                onClick={() => {
                  setStatusFilter(PROJECT_DEFAULTS.status);
                  setOpen(null);
                }}
              />

              {projectStatusOptions.map((item) => (
                <Row
                  key={item.label}
                  label={item.label}
                  active={statusFilter === item.label}
                  colorKey="status"
                  onClick={() => {
                    setStatusFilter(item.label);
                    setOpen(null);
                  }}
                />
              ))}
            </Dropdown>
          )}
        </div>
        {/* PRIORITY */}
        <div className="relative">
          <Pill
            label={priorityFilter}
            active={priorityFilter !== PROJECT_DEFAULTS.priority}
            colorKey="priority"
            onClick={() => setOpen(open === "priority" ? null : "priority")}
          />
          {open === "priority" && (
            <Dropdown>
              <Row
                label="All Priority"
                active={priorityFilter === PROJECT_DEFAULTS.priority}
                colorKey="priority"
                onClick={() => {
                  setPriorityFilter(PROJECT_DEFAULTS.priority);
                  setOpen(null);
                }}
              />

              {projectPriorityOptions.map((item) => (
                <Row
                  key={item.label}
                  label={item.label}
                  active={priorityFilter === item.label}
                  colorKey="priority"
                  onClick={() => {
                    setPriorityFilter(item.label);
                    setOpen(null);
                  }}
                />
              ))}
            </Dropdown>
          )}
        </div>

        {/* DEPARTMENT */}
        <div className="relative">
          <Pill
            label={departmentFilter}
            active={departmentFilter !== PROJECT_DEFAULTS.department}
            colorKey="department"
            onClick={() => setOpen(open === "department" ? null : "department")}
          />
          {open === "department" && (
            <Dropdown>
              <Row
                label="All Departments"
                active={departmentFilter === PROJECT_DEFAULTS.department}
                colorKey="department"
                onClick={() => {
                  setDepartmentFilter(PROJECT_DEFAULTS.department);
                  setOpen(null);
                }}
              />

              {projectDepartmentOptions.map((item) => (
                <Row
                  key={item.label}
                  label={item.label}
                  active={departmentFilter === item.label}
                  colorKey="department"
                  onClick={() => {
                    setDepartmentFilter(item.label);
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
            label={sortFilter}
            active={sortFilter !== PROJECT_DEFAULTS.sort}
            colorKey="sort"
            onClick={() => setOpen(open === "sort" ? null : "sort")}
          />
          {open === "sort" && (
            <Dropdown>
              <Row
                label="Sort By"
                active={sortFilter === PROJECT_DEFAULTS.sort}
                colorKey="sort"
                onClick={() => {
                  setSortFilter(PROJECT_DEFAULTS.sort);
                  setOpen(null);
                }}
              />

              {projectSortOptions.map((item) => (
                <Row
                  key={item.label}
                  label={item.label}
                  active={sortFilter === item.label}
                  colorKey="sort"
                  onClick={() => {
                    setSortFilter(item.label);
                    setOpen(null);
                  }}
                />
              ))}
            </Dropdown>
          )}
        </div>

        {hasFilters && (
          <button
            onClick={clearFilters}
            className="
              h-[40px]
              px-4
              rounded-[10px]
              text-[13px]
              text-[#8A8780]
              flex items-center gap-2
              hover:text-[#E86060]
              hover:bg-[rgba(232,96,96,0.08)]
              transition-all
            "
          >
            <X size={13} />
            Clear
          </button>
        )}

        <div className="relative w-[260px]">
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
            placeholder="Search projects..."
            className="
              h-[42px]
              w-full
              pl-9
              pr-3
              rounded-[12px]
              border border-[#363632]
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

export default Filter;
