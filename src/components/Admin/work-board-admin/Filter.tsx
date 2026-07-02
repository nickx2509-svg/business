"use client";

import React, { useEffect, useRef, useState } from "react";

import { ChevronDown, Search, Users, Building2, Flame, X } from "lucide-react";

import {
  statusOptions,
  priorityOptions,
  summaryStats,
  PILL_COLORS,
  DEFAULTS,
  type DropdownKey,
} from "./filter-data";

import FilterRow from "./FilterRow";

function DropdownMenu({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="
        absolute top-[48px] left-0 z-50 min-w-[220px]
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

function Divider() {
  return <div className="h-[1px] bg-[#363632] mx-2 my-1" />;
}

function Pill({
  label,
  icon,
  dot,
  isActive,
  colorKey,
  onClick,
}: {
  label: string;
  icon?: React.ReactNode;
  dot?: string;
  isActive: boolean;
  colorKey: string;
  onClick: () => void;
}) {
  const pillColor = PILL_COLORS[colorKey];

  return (
    <button
      onClick={onClick}
      style={
        isActive
          ? {
              background: pillColor.bg,
              borderColor: pillColor.border,
              color: pillColor.text,
            }
          : {}
      }
      className={`
        h-[40px]
        px-4
        rounded-[11px]
        border
        flex items-center gap-2
        transition-all duration-200

        ${
          isActive
            ? ""
            : "bg-[#252522] border-[#363632] text-[#8A8780] hover:bg-[#2F2F2C] hover:border-[#4A4A46] hover:text-[#F5F3EF]"
        }
      `}
    >
      {dot && (
        <span
          className="w-[7px] h-[7px] rounded-full"
          style={{ background: dot }}
        />
      )}

      {icon && <span className="text-[#6B6762]">{icon}</span>}

      <span className="text-[13px] font-medium">{label}</span>

      <ChevronDown size={13} className="text-[#5A5651]" />
    </button>
  );
}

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

export default function Filter({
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

  people,
  units,
}: Props) {
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpenDropdown(null);
      }
    }

    document.addEventListener("mousedown", handleClick);

    return () => {
      document.removeEventListener("mousedown", handleClick);
    };
  }, []);

  const toggle = (key: DropdownKey) => {
    setOpenDropdown((prev) => (prev === key ? null : key));
  };

  const hasActiveFilter =
    statusFilter !== DEFAULTS.status ||
    unitFilter !== DEFAULTS.units ||
    peopleFilter !== DEFAULTS.people ||
    priorityFilter !== DEFAULTS.priority;

  function clearAll() {
    setStatusFilter(DEFAULTS.status);
    setUnitFilter(DEFAULTS.units);
    setPeopleFilter(DEFAULTS.people);
    setPriorityFilter(DEFAULTS.priority);
    setSearch("");
  }

  const statusDot =
    statusOptions.find((s) => s.label === statusFilter)?.color || "#504E4A";

  const priorityDot =
    priorityOptions.find((p) => p.label === priorityFilter)?.color || "#504E4A";

  return (
    <div
      ref={containerRef}
      className="w-full flex items-center justify-between gap-5 flex-wrap"
    >
      {/* LEFT */}

      <div className="flex items-center gap-2 flex-wrap">
        {/* STATUS */}

        <div className="relative">
          <Pill
            label={statusFilter}
            dot={statusDot}
            isActive={statusFilter !== DEFAULTS.status}
            colorKey="status"
            onClick={() => toggle("status")}
          />

          {openDropdown === "status" && (
            <DropdownMenu>
              <FilterRow
                label="All Status"
                dropdownKey="status"
                selected={statusFilter === DEFAULTS.status}
                onClick={() => {
                  setStatusFilter(DEFAULTS.status);
                  setOpenDropdown(null);
                }}
              />

              <Divider />

              {statusOptions.map((s) => (
                <FilterRow
                  key={s.label}
                  label={s.label}
                  dot={s.color}
                  dropdownKey="status"
                  selected={statusFilter === s.label}
                  onClick={() => {
                    setStatusFilter(s.label);
                    setOpenDropdown(null);
                  }}
                />
              ))}
            </DropdownMenu>
          )}
        </div>

        {/* UNIT */}

        <div className="relative">
          <Pill
            label={unitFilter}
            icon={<Building2 size={13} />}
            isActive={unitFilter !== DEFAULTS.units}
            colorKey="units"
            onClick={() => toggle("units")}
          />

          {openDropdown === "units" && (
            <DropdownMenu>
              {units.map((unit) => (
                <FilterRow
                  key={unit}
                  label={unit}
                  dropdownKey="units"
                  selected={unitFilter === unit}
                  onClick={() => {
                    setUnitFilter(unit);
                    setOpenDropdown(null);
                  }}
                />
              ))}
            </DropdownMenu>
          )}
        </div>

        {/* PEOPLE */}

        <div className="relative">
          <Pill
            label={peopleFilter}
            icon={<Users size={13} />}
            isActive={peopleFilter !== DEFAULTS.people}
            colorKey="people"
            onClick={() => toggle("people")}
          />

          {openDropdown === "people" && (
            <DropdownMenu>
              {people.map((person) => (
                <FilterRow
                  key={person}
                  label={person}
                  dropdownKey="people"
                  selected={peopleFilter === person}
                  onClick={() => {
                    setPeopleFilter(person);
                    setOpenDropdown(null);
                  }}
                />
              ))}
            </DropdownMenu>
          )}
        </div>

        {/* PRIORITY */}

        <div className="relative">
          <Pill
            label={priorityFilter}
            icon={<Flame size={13} />}
            dot={priorityDot}
            isActive={priorityFilter !== DEFAULTS.priority}
            colorKey="priority"
            onClick={() => toggle("priority")}
          />

          {openDropdown === "priority" && (
            <DropdownMenu>
              {priorityOptions.map((p) => (
                <FilterRow
                  key={p.label}
                  label={p.label}
                  dot={p.color}
                  icon={p.icon}
                  dropdownKey="priority"
                  selected={priorityFilter === p.label}
                  onClick={() => {
                    setPriorityFilter(p.label);
                    setOpenDropdown(null);
                  }}
                />
              ))}
            </DropdownMenu>
          )}
        </div>

        {/* CLEAR */}

        {hasActiveFilter && (
          <button
            onClick={clearAll}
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

        <div className="relative ml-1">
          <Search
            size={13}
            className="
              absolute left-3 top-1/2 -translate-y-1/2
              text-[#5A5651]
            "
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search workflows..."
            className="
              h-[42px]
              w-[240px]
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
              focus:ring-2
              focus:ring-[rgba(109,178,248,0.15)]
            "
          />
        </div>
      </div>

      {/* RIGHT */}

      <div className="flex items-center gap-5">
        {summaryStats.map((stat) => (
          <div key={stat.label} className="flex items-center gap-2">
            <span
              className="w-[7px] h-[7px] rounded-full"
              style={{
                background: stat.color,
              }}
            />

            <span className="text-[13px] text-[#77726B]">
              {stat.label}

              <span className="ml-1 text-[#C5BFB7] font-medium">
                {stat.value}
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
