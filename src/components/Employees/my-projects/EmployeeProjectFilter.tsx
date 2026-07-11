"use client";
import { ChevronDown, Search, X } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import {
  EMPLOYEE_TEAM_DEFAULTS,
  EMPLOYEE_TEAM_PILL_COLORS,
  EMPLOYEE_TEAM_ROW_COLORS,
  employeeTeamSortOptions,
} from "../all-teams/employee-team-filter";
interface Props {
  status: string;
  setStatus: React.Dispatch<React.SetStateAction<string>>;
  sort: string;
  setSort: React.Dispatch<React.SetStateAction<string>>;
  priority: string;
  setPriority: React.Dispatch<React.SetStateAction<string>>;
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  myWork: string;
  setMywork: React.Dispatch<React.SetStateAction<string>>;
}
function EmployeeProjectFilter({
  status,
  setStatus,
  sort,
  setSort,
  priority,
  setPriority,
  search,
  setSearch,
  myWork,
  setMywork,
}) {
  type DropdownType = "status" | "work" | "sort" | "priority" | null;

  const workOption = [
    { label: "My work" },
    { label: "Frontent Developer" },
    { label: "Backend Developer" },
    { label: "Design Developer" },
  ];

  const priorityOption = [
    { label: "Critical" },
    { label: "High" },
    { label: "Medium" },
    { label: "Low" },
  ];

  const statusOption = [
    { label: "Active" },
    { label: "Achived" },
    { label: "Pending" },
  ];
  const [open, setOpen] = useState<DropdownType>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(null);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const hasFilters =
    myWork !== "My work" ||
    sort !== "All sort" ||
    status !== "All status" ||
    priority !== "All priority";

  const clearFilters = () => {
    setMywork("My work");
    setSort("All sort");
    setStatus("All status");
    setPriority("All Priority");
    setSearch("");
  };

  function Pill({
    label,
    active,
    colorKey,
    onClick,
  }: {
    label: string;
    active: boolean;
    colorKey: "status" | "sort";
    onClick: () => void;
  }) {
    const color = EMPLOYEE_TEAM_PILL_COLORS[colorKey];

    function Dropdown({ children }: { children: React.ReactNode }) {
      return (
        <div className="absolute top-[48px] left-0 z-50 min-w-[220px] rounded-[14px] border border-[#484844] bg-[#2A2A27] p-1.5 shadow-[0px_18px_40px_rgba(0,0,0,0.7)]">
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
      colorKey: "status" | "sort";
      onClick: () => void;
    }) {
      const color = EMPLOYEE_TEAM_ROW_COLORS[colorKey];
      return (
        <button
          onClick={onClick}
          style={active ? { background: color.bg, color: color.text } : {}}
          className="w-full h-[38px] px-3 rounded-[8px] text-left text-[13px] text-[#BDB7AF] hover:bg-[#333330] transition-all"
        >
          {label}
        </button>
      );
    }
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
        className="h-[40px] px-4 rounded-[12px] border border-[#363632] text-[#8A8780] flex items-center gap-2 transition-all hover:bg-[#2F2F2C]"
      >
        <span className="text-[13px] font-medium">{label}</span>
        <ChevronDown size={13} />
      </button>
    );
  }

  return (
    <div ref={containerRef}>
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Pill
            label={myWork}
            active={myWork !== "My work"}
            colorKey="status"
            onClick={() => setOpen(open === "status" ? null : "status")}
          />
          {open === "status" && (
            <Dropdown>
              <Row
                label={EMPLOYEE_TEAM_DEFAULTS.status}
                active={myWork === EMPLOYEE_TEAM_DEFAULTS.status}
                colorKey="status"
                onClick={() => {
                  setMywork(EMPLOYEE_TEAM_DEFAULTS.status);
                  setOpen(null);
                }}
              />
              {workOption.map((i) => (
                <Row
                  key={i.label}
                  label={i.label}
                  active={myWork === i.label}
                  colorKey="status"
                  onClick={() => {
                    setMywork(i.label);
                    setOpen(null);
                  }}
                />
              ))}
            </Dropdown>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => setOpen(open === "status" ? null : "status")}
            style={
              status !== "All status"
                ? {
                    background: "rgba(109,178,248,0.10)",
                    borderColor: "rgba(109,178,248,0.22)",
                    color: "#6DB2F8",
                  }
                : {}
            }
            className="h-[40px] px-4 rounded-[12px] border border-[#363632] text-[#8A8780] flex items-center gap-2 transition-all hover:bg-[#2F2F2C]"
          >
            <span className="text-[13px] font-medium">{status}</span>
            <ChevronDown size={13} />
          </button>

          {open == "status" && (
            <Dropdown>
              {statusOption.map((m) => (
                <button
                  key={m.label}
                  onClick={() => {
                    setStatus(m.label);
                    setOpen(null);
                  }}
                  className={`w-full h-[38px] px-3 rounded-[8px] text-left text-[13px] transition-all ${
                    status === m.label
                      ? "bg-[rgba(109,178,248,0.10)] text-[#6DB2F8]"
                      : "text-[#BDB7AF] hover:bg-[#333330]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </Dropdown>
          )}
        </div>

        {/* priority */}

        <div className="relative">
          <button
            onClick={() => setOpen(open === "priority" ? null : "priority")}
            style={
              priority !== "All priority"
                ? {
                    background: "rgba(109,178,248,0.10)",
                    borderColor: "rgba(109,178,248,0.22)",
                    color: "#6DB2F8",
                  }
                : {}
            }
            className="h-[40px] px-4 rounded-[12px] border border-[#363632] text-[#8A8780] flex items-center gap-2 transition-all hover:bg-[#2F2F2C]"
          >
            <span className="text-[13px] font-medium">{priority}</span>
            <ChevronDown size={13} />
          </button>

          {open == "priority" && (
            <Dropdown>
              {priorityOption.map((m) => (
                <button
                  key={m.label}
                  onClick={() => {
                    setPriority(m.label);
                    setOpen(null);
                  }}
                  className={`w-full h-[38px] px-3 rounded-[8px] text-left text-[13px] transition-all ${
                    priority === m.label
                      ? "bg-[rgba(109,178,248,0.10)] text-[#6DB2F8]"
                      : "text-[#BDB7AF] hover:bg-[#333330]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </Dropdown>
          )}
        </div>

        <div className="relative">
          <Pill
            label={sort}
            active={sort !== EMPLOYEE_TEAM_DEFAULTS.sort}
            colorKey="sort"
            onClick={() => setOpen(open === "sort" ? null : "sort")}
          />
          {open === "sort" && (
            <Dropdown>
              <Row
                label={EMPLOYEE_TEAM_DEFAULTS.sort}
                active={sort === EMPLOYEE_TEAM_DEFAULTS.sort}
                colorKey="sort"
                onClick={() => {
                  setSort(EMPLOYEE_TEAM_DEFAULTS.sort);
                  setOpen(null);
                }}
              />
              {employeeTeamSortOptions.map((i) => (
                <Row
                  key={i.label}
                  label={i.label}
                  active={sort === i.label}
                  colorKey="sort"
                  onClick={() => {
                    setSort(i.label);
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
            className="h-[40px] px-4 rounded-[10px] text-[13px] text-[#8A8780] flex items-center gap-2 hover:text-[#E87B7B] hover:bg-[rgba(232,123,123,0.08)] transition-all"
          >
            <X size={13} />
            Clear
          </button>
        )}

        <div className="relative w-[250px]">
          {" "}
          <Search
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#55514C]"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search teams..."
            className="h-[42px] w-full pl-9 pr-3 rounded-[12px] border border-[#363632] bg-transparent text-[#F5F3EF] text-[13px] placeholder:text-[#55514C] outline-none focus:border-[#6DB2F8]"
          />
        </div>
      </div>
    </div>
  );
}

export default EmployeeProjectFilter;
