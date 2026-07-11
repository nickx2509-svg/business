// components/common/MultiSelect.tsx

"use client";

import React, { useEffect, useRef, useState } from "react";

interface Option {
  id: string;
  label: string;
}

interface MultiSelectProps {
  label: string;
  values: string[];
  onChange: (v: string[]) => void;
  options: Option[];
  error?: string;
}

export default function MultiSelect({
  label,
  values,
  onChange,
  options,
  error,
}: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const safeOptions = (options ?? []).filter(
    (o): o is Option =>
      !!o && typeof o.id === "string" && typeof o.label === "string",
  );
  const safeValues = values ?? [];

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function toggle(id: string) {
    if (safeValues.includes(id)) onChange(safeValues.filter((v) => v !== id));
    else onChange([...safeValues, id]);
  }

  const selectedLabels = safeOptions
    .filter((o) => safeValues.includes(o.id))
    .map((o) => o.label);

  return (
    <div className="mb-3" ref={ref}>
      <label className="mb-1 block text-xs text-[#95BAE5]">{label}</label>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full flex-wrap items-center gap-1 rounded border border-[#3a3937] bg-[#1f1e1d] px-2.5 py-1.5 text-left text-xs text-gray-200 focus:border-[#95BAE5]"
      >
        {selectedLabels.length === 0 && (
          <span className="text-gray-500">Select...</span>
        )}
        {selectedLabels.map((l) => (
          <span
            key={l}
            className="rounded bg-[#29333C] px-1.5 py-0.5 text-[11px] text-[#95BAE5]"
          >
            {l}
          </span>
        ))}
      </button>

      {open && (
        <div className="mt-1 max-h-40 overflow-y-auto rounded border border-[#3a3937] bg-[#1f1e1d]">
          {safeOptions.map((o) => {
            const checked = safeValues.includes(o.id);
            return (
              <label
                key={o.id}
                className="flex cursor-pointer items-center gap-2 px-2.5 py-1.5 text-xs text-gray-200 hover:bg-[#29333C]"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(o.id)}
                  className="accent-[#D97757]"
                />
                {o.label}
              </label>
            );
          })}
        </div>
      )}

      {error && <p className="mt-1 text-[11px] text-[#D97757]">{error}</p>}
    </div>
  );
}
