"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import {
  EMPLOYEE_TEAM_DEFAULTS,
  EMPLOYEE_TEAM_PILL_COLORS,
  EMPLOYEE_TEAM_ROW_COLORS,
  employeeTeamSortOptions,
  employeeTeamStatusOptions,
} from "./employee-team-filter";

interface Props {
  teamStatus: string;
  setTeamStatus: React.Dispatch<React.SetStateAction<string>>;
  manager: string;
  setManager: React.Dispatch<React.SetStateAction<string>>;
  sort: string;
  setSort: React.Dispatch<React.SetStateAction<string>>;
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  role: string;
  setRole: React.Dispatch<React.SetStateAction<string>>;
}

type DropdownType = "status" | "manager" | "sort" | "role" | null;

const managerOptions = [
  { label: "All Managers" },
  { label: "Sarah Wilson" },
  { label: "John Carter" },
  { label: "Emily Davis" },
];

const roleOptions = [
  { label: "Frontent Developer" },
  { label: "Backend Developer" },
  { label: "Ai Developer" },
  { label: "Full Stack Developer" },
];

export default function EmployeeTeamFilter({
  teamStatus,
  setTeamStatus,
  manager,
  setManager,
  sort,
  setSort,
  search,
  setSearch,
  role,
  setRole,
}: Props) {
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
    teamStatus !== EMPLOYEE_TEAM_DEFAULTS.status ||
    sort !== EMPLOYEE_TEAM_DEFAULTS.sort ||
    manager !== "All Managers" ||
    role !== "All Role";

  const clearFilters = () => {
    setTeamStatus(EMPLOYEE_TEAM_DEFAULTS.status);
    setSort(EMPLOYEE_TEAM_DEFAULTS.sort);
    setManager("All Managers");
    setRole("All Role");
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
    <div ref={containerRef}>
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Pill
            label={teamStatus}
            active={teamStatus !== EMPLOYEE_TEAM_DEFAULTS.status}
            colorKey="status"
            onClick={() => setOpen(open === "status" ? null : "status")}
          />
          {open === "status" && (
            <Dropdown>
              <Row
                label={EMPLOYEE_TEAM_DEFAULTS.status}
                active={teamStatus === EMPLOYEE_TEAM_DEFAULTS.status}
                colorKey="status"
                onClick={() => {
                  setTeamStatus(EMPLOYEE_TEAM_DEFAULTS.status);
                  setOpen(null);
                }}
              />
              {employeeTeamStatusOptions.map((i) => (
                <Row
                  key={i.label}
                  label={i.label}
                  active={teamStatus === i.label}
                  colorKey="status"
                  onClick={() => {
                    setTeamStatus(i.label);
                    setOpen(null);
                  }}
                />
              ))}
            </Dropdown>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => setOpen(open === "manager" ? null : "manager")}
            style={
              manager !== "All Managers"
                ? {
                    background: "rgba(109,178,248,0.10)",
                    borderColor: "rgba(109,178,248,0.22)",
                    color: "#6DB2F8",
                  }
                : {}
            }
            className="h-[40px] px-4 rounded-[12px] border border-[#363632] text-[#8A8780] flex items-center gap-2 transition-all hover:bg-[#2F2F2C]"
          >
            <span className="text-[13px] font-medium">{manager}</span>
            <ChevronDown size={13} />
          </button>

          {open == "manager" && (
            <Dropdown>
              {managerOptions.map((m) => (
                <button
                  key={m.label}
                  onClick={() => {
                    setManager(m.label);
                    setOpen(null);
                  }}
                  className={`w-full h-[38px] px-3 rounded-[8px] text-left text-[13px] transition-all ${
                    manager === m.label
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

        {/* Role */}

        <div className="relative">
          <button
            onClick={() => setOpen(open === "role" ? null : "role")}
            style={
              role !== "All Role"
                ? {
                    background: "rgba(109,178,248,0.10)",
                    borderColor: "rgba(109,178,248,0.22)",
                    color: "#6DB2F8",
                  }
                : {}
            }
            className="h-[40px] px-4 rounded-[12px] border border-[#363632] text-[#8A8780] flex items-center gap-2 transition-all hover:bg-[#2F2F2C]"
          >
            <span className="text-[13px] font-medium">{role}</span>
            <ChevronDown size={13} />
          </button>

          {open == "role" && (
            <Dropdown>
              {roleOptions.map((m) => (
                <button
                  key={m.label}
                  onClick={() => {
                    setRole(m.label);
                    setOpen(null);
                  }}
                  className={`w-full h-[38px] px-3 rounded-[8px] text-left text-[13px] transition-all ${
                    role === m.label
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
