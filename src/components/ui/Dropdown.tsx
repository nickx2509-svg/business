"use client";

import { Check, ChevronDown } from "lucide-react";
import { useDropdown } from "../Layout/useDropdown";
import { MENU_ITEM, MENU_PANEL } from "../Layout/menuStyles";

type Opt = { v: string; l: string };

export default function Dropdown({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: Opt[] }) {
  const dd = useDropdown();
  const cur = options.find((o) => o.v === value) ?? options[0];
  return (
    <div ref={dd.ref} className="relative">
      <button type="button" aria-label={label} aria-haspopup="menu" aria-expanded={dd.open} onClick={() => dd.setOpen((v) => !v)}
        className={`flex h-10 items-center gap-2 rounded-lg px-3.5 text-[14px] font-medium transition-colors hover:bg-[#303030] ${value ? "text-fg" : "text-[#7F7A69]"} ${dd.open ? "bg-[#303030]" : ""}`}>
        {cur.l}<ChevronDown size={16} />
      </button>
      {dd.open && (
        <div role="menu" className={`absolute left-0 top-full z-40 mt-2 min-w-[220px] ${MENU_PANEL}`}>
          {options.map((o) => (
            <button key={o.v} type="button" role="menuitemradio" aria-checked={o.v === value} onClick={() => { onChange(o.v); dd.setOpen(false); }} className={MENU_ITEM}>
              <span className="flex-1">{o.l}</span>{o.v === value && <Check size={16} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}