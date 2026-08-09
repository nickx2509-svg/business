// DepartmentFilter.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Search, X, Check, SlidersHorizontal } from "lucide-react";

import {
  DEPARTMENT_DEFAULTS,
  departmentStatusOptions,
  departmentHeadOptions,
  departmentSortOptions,
  DEPARTMENT_PILL_COLORS,
  DEPARTMENT_DESTRUCTIVE,
} from "./filter-department.data";

type Props = {
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  status: string;
  setStatus: React.Dispatch<React.SetStateAction<string>>;
  head: string;
  setHead: React.Dispatch<React.SetStateAction<string>>;
  sort: string;
  setSort: React.Dispatch<React.SetStateAction<string>>;
};

type ColorToken = { bg: string; border: string; text: string };
type DropdownKey = "status" | "head" | "sort";

/* ── one dropdown primitive, reused for status / head / sort ──
   Fixing hover/spacing/behaviour here fixes it everywhere, instead
   of drifting across three hand-written copies. ── */
function FilterDropdown({
  name,
  value,
  defaultValue,
  options,
  colorToken,
  isOpen,
  onToggle,
  onSelect,
  width = 230,
}: {
  name: DropdownKey;
  value: string;
  defaultValue: string;
  options: { label: string }[];
  colorToken: ColorToken;
  isOpen: boolean;
  onToggle: () => void;
  onSelect: (value: string) => void;
  width?: number;
}) {
  const isActive = value !== defaultValue;

  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className="h-[44px] px-4 rounded-[12px] flex items-center gap-2 text-[13px] font-medium transition-colors duration-150"
        style={
          isActive
            ? {
                background: colorToken.bg,
                border: `1px solid ${colorToken.border}`,
                color: colorToken.text,
              }
            : {
                background: "#201E1D",
                border: "1px solid #2C2C2B",
                color: "#C2BDB6",
              }
        }
      >
        {isActive && (
          <span
            className="w-[6px] h-[6px] rounded-full shrink-0"
            style={{ background: colorToken.text }}
          />
        )}
        {value}
        <ChevronDown
          size={14}
          className={`transition-transform duration-200 shrink-0 ${isOpen ? "rotate-180" : ""}`}
          style={{ color: isActive ? colorToken.text : "#56534D" }}
        />
      </button>

      {isOpen && (
        <div
          className="absolute top-[52px] left-0 rounded-[14px] overflow-hidden z-50"
          style={{ width, background: "#201E1D", border: "1px solid #2C2C2B" }}
        >
          <button
            onClick={() => onSelect(defaultValue)}
            className="w-full h-[38px] px-4 flex items-center justify-between text-[12.5px] text-[#8A8780] hover:bg-[#262421] transition-colors duration-150"
          >
            {defaultValue}
            {value === defaultValue && (
              <Check size={13} style={{ color: colorToken.text }} />
            )}
          </button>

          <div className="h-[1px] bg-[#2C2C2B]" />

          {options.map((item) => (
            <button
              key={item.label}
              onClick={() => onSelect(item.label)}
              className="w-full h-[38px] px-4 flex items-center justify-between text-[12.5px] text-[#C2BDB6] hover:bg-[#262421] transition-colors duration-150"
            >
              {item.label}
              {value === item.label && (
                <Check size={13} style={{ color: colorToken.text }} />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function DepartmentFilter({
  search,
  setSearch,
  status,
  setStatus,
  head,
  setHead,
  sort,
  setSort,
}: Props) {
  const [open, setOpen] = useState<null | DropdownKey>(null);
  const [searchFocused, setSearchFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(null);
      }
    }
    window.addEventListener("mousedown", handleClickOutside);
    return () => window.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeCount = [
    status !== DEPARTMENT_DEFAULTS.status,
    head !== DEPARTMENT_DEFAULTS.head,
    sort !== DEPARTMENT_DEFAULTS.sort,
  ].filter(Boolean).length;

  function clearFilters() {
    setStatus(DEPARTMENT_DEFAULTS.status);
    setHead(DEPARTMENT_DEFAULTS.head);
    setSort(DEPARTMENT_DEFAULTS.sort);
  }

  return (
    <div
      ref={containerRef}
      className="flex items-center justify-between gap-4 flex-wrap px-4 py-3.5 rounded-[16px]"
      style={{ background: "#1C1A19", border: "1px solid #2C2C2B" }}
    >
      {/* LEFT: filters */}
      <div className="flex items-center gap-2.5 flex-wrap">
        <div className="flex items-center gap-1.5 pr-1 text-[#56534D] shrink-0">
          <SlidersHorizontal size={13} />
        </div>

        <FilterDropdown
          name="status"
          value={status}
          defaultValue={DEPARTMENT_DEFAULTS.status}
          options={departmentStatusOptions}
          colorToken={DEPARTMENT_PILL_COLORS.status}
          isOpen={open === "status"}
          onToggle={() => setOpen((p) => (p === "status" ? null : "status"))}
          onSelect={(v) => {
            setStatus(v);
            setOpen(null);
          }}
        />

        <FilterDropdown
          name="head"
          value={head}
          defaultValue={DEPARTMENT_DEFAULTS.head}
          options={departmentHeadOptions}
          colorToken={DEPARTMENT_PILL_COLORS.head}
          isOpen={open === "head"}
          onToggle={() => setOpen((p) => (p === "head" ? null : "head"))}
          onSelect={(v) => {
            setHead(v);
            setOpen(null);
          }}
          width={220}
        />

        <FilterDropdown
          name="sort"
          value={sort}
          defaultValue={DEPARTMENT_DEFAULTS.sort}
          options={departmentSortOptions}
          colorToken={DEPARTMENT_PILL_COLORS.sort}
          isOpen={open === "sort"}
          onToggle={() => setOpen((p) => (p === "sort" ? null : "sort"))}
          onSelect={(v) => {
            setSort(v);
            setOpen(null);
          }}
          width={220}
        />

        {activeCount > 0 && (
          <button
            onClick={clearFilters}
            className="h-[38px] px-3.5 rounded-[10px] text-[12px] font-medium flex items-center gap-1.5 transition-colors duration-150"
            style={{
              background: DEPARTMENT_DESTRUCTIVE.bg,
              border: `1px solid ${DEPARTMENT_DESTRUCTIVE.border}`,
              color: DEPARTMENT_DESTRUCTIVE.text,
            }}
          >
            <X size={12} />
            Clear ({activeCount})
          </button>
        )}
      </div>

      {/* RIGHT: search */}
      <div className="relative w-full max-w-[300px]">
        <Search
          size={15}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-150"
          style={{ color: searchFocused ? "#9EC4F2" : "#56534D" }}
        />

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          placeholder="Search departments..."
          className="w-full h-[40px] pl-10 pr-9 rounded-[11px] bg-[#201E1D] text-[#EDEBE6] text-[13px] placeholder:text-[#56534D] outline-none border transition-colors duration-150"
          style={{ borderColor: searchFocused ? "#9EC4F2" : "#2C2C2B" }}
        />

        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#56534D] hover:text-[#8A8780] transition-colors duration-150"
          >
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

export default DepartmentFilter;
