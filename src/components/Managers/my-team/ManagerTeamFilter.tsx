"use client";

import React, { useEffect, useRef, useState } from "react";
import { Search, ChevronDown, X } from "lucide-react";

import {
  TEAM_DEFAULTS,
  TEAM_PILL_COLORS,
  TEAM_ROW_COLORS,
  teamStatusOptions,
  teamHealthOptions,
  teamSortOptions,
  teamProjectOptions,
} from "./team-filter-data";
interface Props {
  statusFilter: string;
  setStatusFilter: React.Dispatch<React.SetStateAction<string>>;

  healthFilter: string;
  setHealthFilter: React.Dispatch<React.SetStateAction<string>>;

  projectFilter: string;

  setProjectFilter: React.Dispatch<React.SetStateAction<string>>;
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;

  sortFilter: string;
  setSortFilter: React.Dispatch<React.SetStateAction<string>>;
}

type DropdownType = "status" | "health" | "projects" | "sort" | null;
export default function ManagerTeamFilter({
  statusFilter,
  setStatusFilter,

  healthFilter,
  setHealthFilter,

  projectFilter,

  setProjectFilter,

  search,
  setSearch,

  sortFilter,
  setSortFilter,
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
    statusFilter !== TEAM_DEFAULTS.status ||
    healthFilter !== TEAM_DEFAULTS.health ||
    projectFilter !== TEAM_DEFAULTS.projects ||
    sortFilter !== TEAM_DEFAULTS.sort;
  function clearFilters() {
    setStatusFilter(TEAM_DEFAULTS.status);
    setHealthFilter(TEAM_DEFAULTS.health);
    setProjectFilter(TEAM_DEFAULTS.projects);
    setSortFilter(TEAM_DEFAULTS.sort);
    setSearch("");
  }

  function Pill({
    label,
    active,
    colorKey = "status",
    onClick,
  }: {
    label: string;
    active: boolean;
    colorKey?: keyof typeof TEAM_PILL_COLORS;
    onClick: () => void;
  }) {
    const color = TEAM_PILL_COLORS[colorKey] ?? TEAM_PILL_COLORS["status"];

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
        rounded-[11px]
        border
        flex items-center gap-2
        transition-all duration-200
        bg-[#252522]
        border-[#363632]
        text-[#8A8780]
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
    colorKey = "status",
    onClick,
  }: {
    label: string;
    active: boolean;
    colorKey?: keyof typeof TEAM_ROW_COLORS;
    onClick: () => void;
  }) {
    const color = TEAM_ROW_COLORS[colorKey] ?? TEAM_ROW_COLORS["status"];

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
        transition-all
        text-[#BDB7AF]
        hover:bg-[#333330]
      "
      >
        {label}
      </button>
    );
  }
  return (
    <div ref={containerRef}>
      <div className="flex flex-wrap gap-3 items-center">
        {/* STATUS */}

        <div className="relative">
          <Pill
            label={statusFilter}
            colorKey="status"
            active={statusFilter !== TEAM_DEFAULTS.status}
            onClick={() => setOpen(open === "status" ? null : "status")}
          />

          {open === "status" && (
            <Dropdown>
              <Row
                label="All Status"
                active={statusFilter === TEAM_DEFAULTS.status}
                onClick={() => {
                  setStatusFilter(TEAM_DEFAULTS.status);
                  setOpen(null);
                }}
              />

              {teamStatusOptions.map((item) => (
                <Row
                  key={item.label}
                  label={item.label}
                  active={statusFilter === item.label}
                  onClick={() => {
                    setStatusFilter(item.label);
                    setOpen(null);
                  }}
                />
              ))}
            </Dropdown>
          )}
        </div>
        <div className="relative">
          <Pill
            label={healthFilter}
            active={healthFilter !== TEAM_DEFAULTS.health}
            colorKey="health"
            onClick={() => setOpen(open === "health" ? null : "health")}
          />

          {open === "health" && (
            <Dropdown>
              <Row
                label="All Health"
                colorKey="health"
                active={healthFilter === TEAM_DEFAULTS.health}
                onClick={() => {
                  setHealthFilter(TEAM_DEFAULTS.health);
                  setOpen(null);
                }}
              />

              {teamHealthOptions.map((item) => (
                <Row
                  key={item.label}
                  label={item.label}
                  colorKey="health"
                  active={healthFilter === item.label}
                  onClick={() => {
                    setHealthFilter(item.label);
                    setOpen(null);
                  }}
                />
              ))}
            </Dropdown>
          )}
        </div>
        <div className="relative">
          <Pill
            label={projectFilter}
            active={projectFilter !== TEAM_DEFAULTS.projects}
            colorKey="projects"
            onClick={() => setOpen(open === "projects" ? null : "projects")}
          />

          {open === "projects" && (
            <Dropdown>
              <Row
                label="All Projects"
                colorKey="projects"
                active={projectFilter === TEAM_DEFAULTS.projects}
                onClick={() => {
                  setProjectFilter(TEAM_DEFAULTS.projects);
                  setOpen(null);
                }}
              />

              {teamProjectOptions.map((item) => (
                <Row
                  key={item.label}
                  label={item.label}
                  colorKey="projects"
                  active={projectFilter === item.label}
                  onClick={() => {
                    setProjectFilter(item.label);
                    setOpen(null);
                  }}
                />
              ))}
            </Dropdown>
          )}
        </div>

        <div className="relative">
          <Pill
            label={sortFilter}
            active={sortFilter !== TEAM_DEFAULTS.sort}
            colorKey="status"
            onClick={() => setOpen(open === "sort" ? null : "sort")}
          />

          {open === "sort" && (
            <Dropdown>
              <Row
                label="Sort By"
                active={sortFilter === TEAM_DEFAULTS.sort}
                onClick={() => {
                  setSortFilter(TEAM_DEFAULTS.sort);
                  setOpen(null);
                }}
              />

              {teamSortOptions.map((item) => (
                <Row
                  key={item.label}
                  label={item.label}
                  active={sortFilter === item.label}
                  onClick={() => {
                    setSortFilter(item.label);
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

              flex items-center gap-2

              text-[13px]

              text-[#8A8780]

              hover:text-[#E86060]

              hover:bg-[rgba(232,96,96,0.08)]

              transition-all
            "
          >
            <X size={13} />
            Clear
          </button>
        )}

        {/* SEARCH */}

        <div className="relative w-[240px]">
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
            placeholder="Search teams..."
            className="
              h-[42px]
              w-full

              pl-9
              pr-3

              rounded-[12px]

              border border-[#363632]

              bg-[#262624]

              text-[13px]
              text-[#F5F3EF]

              placeholder:text-[#504E4A]

              outline-none

              transition-all duration-200

              focus:border-[#6DB2F8]
            "
          />
        </div>
      </div>
    </div>
  );
}
