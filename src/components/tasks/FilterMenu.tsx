"use client";

import { Check, ChevronDown } from "lucide-react";
import { useDropdown } from "../Layout/useDropdown";
import { MENU_DIVIDER, MENU_ITEM, MENU_PANEL } from "../Layout/menuStyles";

type Option = { value: string; label: string };

type Props = {
  label: string;
  options: Option[];
  selected: string[];
  onChange: (next: string[]) => void;
};

export default function FilterMenu({ label, options, selected, onChange }: Props) {
  const { open, setOpen, ref } = useDropdown();

  const toggle = (v: string) =>
    onChange(selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[13px] transition-colors duration-100 hover:bg-hover hover:text-fg ${
          selected.length || open
            ? "border-line-strong bg-hover text-fg"
            : "border-line text-fg-secondary"
        }`}
      >
        {label}
        {selected.length > 0 && (
          <span className="rounded-full bg-active px-1.5 text-[11px] leading-[18px] text-fg">
            {selected.length}
          </span>
        )}
        <ChevronDown size={13} strokeWidth={1.7} />
      </button>

      {open && (
        <div
          role="menu"
          className={`absolute left-0 top-full z-40 mt-2 max-h-72 w-56 overflow-auto ${MENU_PANEL}`}
        >
          {options.map((o) => {
            const on = selected.includes(o.value);
            return (
              <button
                key={o.value}
                type="button"
                role="menuitemcheckbox"
                aria-checked={on}
                onClick={() => toggle(o.value)}
                className={MENU_ITEM}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    on ? "border-white bg-white text-[#191919]" : "border-white/25"
                  }`}
                >
                  {on && <Check size={11} strokeWidth={3} />}
                </span>
                <span className="flex-1 truncate text-left">{o.label}</span>
              </button>
            );
          })}
          {selected.length > 0 && (
            <>
              <div className={MENU_DIVIDER} />
              <button type="button" onClick={() => onChange([])} className={MENU_ITEM}>
                Clear
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}