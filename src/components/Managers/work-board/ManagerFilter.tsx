"use client";

import React, { useEffect, useRef, useState } from "react";
import { Search, ChevronDown, Building2, Users, Flame, X } from "lucide-react";

import {
  DEFAULTS,
  PILL_COLORS,
  ROW_COLORS,
  statusOptions,
  priorityOptions,
} from "../../Admin/work-board-admin/filter-data";

type Props = {
  people: string[];
  units: string[];

  statusFilter: string;
  setStatusFilter: React.Dispatch<React.SetStateAction<string>>;

  unitFilter: string;
  setUnitFilter: React.Dispatch<React.SetStateAction<string>>;

  peopleFilter: string;
  setPeopleFilter: React.Dispatch<React.SetStateAction<string>>;

  priorityFilter: string;
  setPriorityFilter: React.Dispatch<React.SetStateAction<string>>;

  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
};

type DropdownType = "status" | "unit" | "people" | "priority" | null;

export default function ManagerFilter({
  people,
  units,

  statusFilter,
  setStatusFilter,

  unitFilter,
  setUnitFilter,

  peopleFilter,
  setPeopleFilter,

  priorityFilter,
  setPriorityFilter,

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
    statusFilter !== DEFAULTS.status ||
    unitFilter !== DEFAULTS.units ||
    peopleFilter !== "My Team" ||
    priorityFilter !== DEFAULTS.priority;

  function clearFilters() {
    setStatusFilter(DEFAULTS.status);
    setUnitFilter(DEFAULTS.units);
    setPeopleFilter("My Team");
    setPriorityFilter(DEFAULTS.priority);
    setSearch("");
  }

  function Pill({ label, colorKey, active, icon, onClick }: any) {
    const color = PILL_COLORS[colorKey];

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
        {icon}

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

  function Row({ label, active, colorKey, onClick }: any) {
    const color = ROW_COLORS[colorKey];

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
            active={statusFilter !== DEFAULTS.status}
            onClick={() => setOpen(open === "status" ? null : "status")}
          />

          {open === "status" && (
            <Dropdown>
              <Row
                label="All Status"
                colorKey="status"
                active={statusFilter === DEFAULTS.status}
                onClick={() => {
                  setStatusFilter(DEFAULTS.status);
                  setOpen(null);
                }}
              />

              {statusOptions.map((item) => (
                <Row
                  key={item.label}
                  label={item.label}
                  colorKey="status"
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

        {/* UNIT */}

        <div className="relative">
          <Pill
            label={unitFilter}
            colorKey="units"
            active={unitFilter !== DEFAULTS.units}
            icon={<Building2 size={13} />}
            onClick={() => setOpen(open === "unit" ? null : "unit")}
          />

          {open === "unit" && (
            <Dropdown>
              {units.map((unit) => (
                <Row
                  key={unit}
                  label={unit}
                  colorKey="units"
                  active={unitFilter === unit}
                  onClick={() => {
                    setUnitFilter(unit);
                    setOpen(null);
                  }}
                />
              ))}
            </Dropdown>
          )}
        </div>

        {/* PEOPLE */}

        <div className="relative">
          <Pill
            label={peopleFilter}
            colorKey="people"
            active={peopleFilter !== "My Team"}
            icon={<Users size={13} />}
            onClick={() => setOpen(open === "people" ? null : "people")}
          />

          {open === "people" && (
            <Dropdown>
              {people.map((person) => (
                <Row
                  key={person}
                  label={person}
                  colorKey="people"
                  active={peopleFilter === person}
                  onClick={() => {
                    setPeopleFilter(person);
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
            colorKey="priority"
            active={priorityFilter !== DEFAULTS.priority}
            icon={<Flame size={13} />}
            onClick={() => setOpen(open === "priority" ? null : "priority")}
          />

          {open === "priority" && (
            <Dropdown>
              {priorityOptions.map((priority) => (
                <Row
                  key={priority.label}
                  label={priority.label}
                  colorKey="priority"
                  active={priorityFilter === priority.label}
                  onClick={() => {
                    setPriorityFilter(priority.label);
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

        <div className="relative flex-1 min-w-[260px]">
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
            placeholder="Search workflows..."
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
