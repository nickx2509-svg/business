"use client";

import { CheckCircle2 } from "lucide-react";
import { ROW_COLORS } from "./filter-data";

type Props = {
  label: string;
  dot?: string;
  icon?: string | null;
  selected?: boolean;
  dropdownKey: string;
  onClick: () => void;
};

export default function FilterRow({
  label,
  dot,
  icon,
  selected,
  dropdownKey,
  onClick,
}: Props) {
  const rowColor = ROW_COLORS[dropdownKey];

  return (
    <button
      onClick={onClick}
      style={selected ? { background: rowColor.bg, color: rowColor.text } : {}}
      className={`
        w-full h-[38px] px-3 rounded-[8px]
        flex items-center gap-2.5
        transition-colors duration-150 text-left
        ${
          selected
            ? ""
            : "text-[#C2BDB6] hover:bg-[#333330] hover:text-[#F5F3EF]"
        }
      `}
    >
      {dot && (
        <span
          className="w-[8px] h-[8px] rounded-full flex-shrink-0"
          style={{ background: dot }}
        />
      )}

      {icon && <span className="text-[13px] leading-none">{icon}</span>}

      <span className="text-[13px] font-medium flex-1">{label}</span>

      {selected && (
        <CheckCircle2
          size={13}
          className="ml-auto flex-shrink-0"
          style={{ color: rowColor.text }}
        />
      )}
    </button>
  );
}
