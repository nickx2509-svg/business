"use client";

import { useEffect, useRef, useState } from "react";

import { ChevronDown, Search, Building2, Flame, Clock3, X } from "lucide-react";
import {
  DEFAULTS,
  PILL_COLORS,
  priorityOptions,
  statusOptions,
  unitOptions,
} from "../../Admin/work-board-admin/filter-data";

type DropdownKey = "status" | "priority" | "units" | "time" | null;

type Props = {
  statusFilter: string;

  setStatusFilter: React.Dispatch<React.SetStateAction<string>>;

  priorityFilter: string;

  setPriorityFilter: React.Dispatch<React.SetStateAction<string>>;

  unitFilter: string;

  setUnitFilter: React.Dispatch<React.SetStateAction<string>>;

  timeFilter: string;

  setTimeFilter: React.Dispatch<React.SetStateAction<string>>;

  search: string;

  setSearch: React.Dispatch<React.SetStateAction<string>>;
};

const timeOptions = ["All Time", "Today", "This Week", "Overdue"];

function Filter({
  statusFilter,
  setStatusFilter,

  priorityFilter,
  setPriorityFilter,

  unitFilter,
  setUnitFilter,

  timeFilter,
  setTimeFilter,

  search,
  setSearch,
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

  function Pill({ label, active, colorKey, icon, onClick }: any) {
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
          absolute top-[48px] left-0 z-50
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

  function Row({ label, active, onClick }: any) {
    return (
      <button
        onClick={onClick}
        className={`
          w-full
          h-[38px]
          px-3
          rounded-[8px]

          text-left
          text-[13px]

          transition-all

          ${
            active
              ? "bg-[#31312E] text-[#F5F3EF]"
              : "text-[#BDB7AF] hover:bg-[#333330]"
          }
        `}
      >
        {label}
      </button>
    );
  }

  const hasFilters =
    statusFilter !== DEFAULTS.status ||
    priorityFilter !== DEFAULTS.priority ||
    unitFilter !== DEFAULTS.units ||
    timeFilter !== "All Time";

  function clearAll() {
    setStatusFilter(DEFAULTS.status);

    setPriorityFilter(DEFAULTS.priority);

    setUnitFilter(DEFAULTS.units);

    setTimeFilter("All Time");

    setSearch("");
  }

  return (
    <div
      ref={containerRef}
      className="
        flex items-center justify-between
        gap-5
        flex-wrap
      "
    >
      {/* LEFT */}

      <div className="flex items-center gap-2 flex-wrap">
        {/* STATUS */}

        <div className="relative">
          <Pill
            label={statusFilter}
            active={statusFilter !== DEFAULTS.status}
            colorKey="status"
            onClick={() =>
              setOpenDropdown(openDropdown === "status" ? null : "status")
            }
          />

          {openDropdown === "status" && (
            <Dropdown>
              {statusOptions.map((item) => (
                <Row
                  key={item.label}
                  label={item.label}
                  active={statusFilter === item.label}
                  onClick={() => {
                    setStatusFilter(item.label);

                    setOpenDropdown(null);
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
            active={priorityFilter !== DEFAULTS.priority}
            colorKey="priority"
            icon={<Flame size={13} />}
            onClick={() =>
              setOpenDropdown(openDropdown === "priority" ? null : "priority")
            }
          />

          {openDropdown === "priority" && (
            <Dropdown>
              {priorityOptions.map((item) => (
                <Row
                  key={item.label}
                  label={item.label}
                  active={priorityFilter === item.label}
                  onClick={() => {
                    setPriorityFilter(item.label);

                    setOpenDropdown(null);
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
            active={unitFilter !== DEFAULTS.units}
            colorKey="units"
            icon={<Building2 size={13} />}
            onClick={() =>
              setOpenDropdown(openDropdown === "units" ? null : "units")
            }
          />

          {openDropdown === "units" && (
            <Dropdown>
              {unitOptions.map((item) => (
                <Row
                  key={item}
                  label={item}
                  active={unitFilter === item}
                  onClick={() => {
                    setUnitFilter(item);

                    setOpenDropdown(null);
                  }}
                />
              ))}
            </Dropdown>
          )}
        </div>

        {/* TIME */}

        <div className="relative">
          <Pill
            label={timeFilter}
            active={timeFilter !== "All Time"}
            colorKey="people"
            icon={<Clock3 size={13} />}
            onClick={() =>
              setOpenDropdown(openDropdown === "time" ? null : "time")
            }
          />

          {openDropdown === "time" && (
            <Dropdown>
              {timeOptions.map((item) => (
                <Row
                  key={item}
                  label={item}
                  active={timeFilter === item}
                  onClick={() => {
                    setTimeFilter(item);

                    setOpenDropdown(null);
                  }}
                />
              ))}
            </Dropdown>
          )}
        </div>

        {/* CLEAR */}

        {hasFilters && (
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
            "
          />
        </div>
      </div>
    </div>
  );
}

export default Filter;
