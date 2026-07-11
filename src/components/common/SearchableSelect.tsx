// components/common/SearchableSelect.tsx

"use client";

import React, { useEffect, useRef, useState } from "react";
import { Search, ChevronDown, Check } from "lucide-react";

interface Option {
  id: string;
  label: string;
}

interface SearchableSelectProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: Option[];
  error?: string;
  placeholder?: string;
}

export default function SearchableSelect({
  label,
  value,
  onChange,
  options,
  error,
  placeholder = "Search...",
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Defensive: never trust incoming options blindly — filter out
  // anything without a proper string id/label before using it anywhere.
  const safeOptions = (options ?? []).filter(
    (o): o is Option =>
      !!o && typeof o.id === "string" && typeof o.label === "string",
  );

  const selected = safeOptions.find((o) => o.id === value);

  const filtered = safeOptions.filter((o) =>
    o.label.toLowerCase().includes(query.toLowerCase()),
  );

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setQuery("");
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  function handleSelect(id: string) {
    onChange(id);
    setOpen(false);
    setQuery("");
  }

  return (
    <div className="mb-3" ref={wrapperRef}>
      <label className="mb-1 block text-xs text-[#95BAE5]">{label}</label>

      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center justify-between rounded border border-[#3a3937] bg-[#1f1e1d] px-2.5 py-1.5 text-left text-xs text-gray-200 focus:border-[#95BAE5]"
        >
          <span className={selected ? "text-gray-200" : "text-gray-500"}>
            {selected ? selected.label : "Select..."}
          </span>
          <ChevronDown size={14} className="text-gray-500" />
        </button>

        {open && (
          <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-10 rounded border border-[#3a3937] bg-[#1f1e1d]">
            <div className="flex items-center gap-2 border-b border-[#3a3937] px-2.5 py-2">
              <Search size={13} className="text-gray-500 flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={placeholder}
                className="w-full bg-transparent text-xs text-gray-200 outline-none placeholder:text-gray-500"
              />
            </div>

            <div className="max-h-40 overflow-y-auto">
              {filtered.length === 0 && (
                <p className="px-2.5 py-2 text-xs text-gray-500">No results.</p>
              )}
              {filtered.map((o) => {
                const isSelected = o.id === value;
                return (
                  <button
                    type="button"
                    key={o.id}
                    onClick={() => handleSelect(o.id)}
                    className="flex w-full items-center justify-between px-2.5 py-1.5 text-left text-xs text-gray-200 hover:bg-[#29333C]"
                  >
                    <span className={isSelected ? "text-[#95BAE5]" : ""}>
                      {o.label}
                    </span>
                    {isSelected && (
                      <Check size={13} className="text-[#95BAE5]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {error && <p className="mt-1 text-[11px] text-[#D97757]">{error}</p>}
    </div>
  );
}
