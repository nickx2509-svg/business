"use client";

import { ChevronDown } from "lucide-react";

type Option = {
  label: string;
};

type ColorScheme = {
  bg: string;
  border?: string;
  text: string;
};

type Props = {
  label: string;

  defaultValue: string;

  open: boolean;

  options: Option[];

  pill: ColorScheme;

  row: ColorScheme;

  onToggle: () => void;

  onSelect: (value: string) => void;

  width?: string;
};

function FilterDropdown({
  label,
  defaultValue,
  open,
  options,
  pill,
  row,
  onToggle,
  onSelect,
  width = "240px",
}: Props) {
  const selected = label !== defaultValue;

  return (
    <div className="relative">
      {/* BUTTON */}

      <button
        onClick={onToggle}
        className={`
    h-[46px]
    px-6
    rounded-[14px]
    border
    flex
    items-center
    gap-2
    text-[13px]
    font-medium
    transition-all

    ${
      selected
        ? ""
        : "bg-[#232320] border-[#343431] text-[#CFC9C1] hover:bg-[#2A2A27] hover:border-[#4B4B46] hover:text-[#F5F3EF]"
    }
  `}
        style={
          selected
            ? {
                background: pill.bg,
                border: `1px solid ${pill.border}`,
                color: pill.text,
              }
            : undefined
        }
      >
        {!selected && (
          <>
            <span className="text-[#CFC9C1]">{label}</span>
          </>
        )}

        {selected && label}

        <ChevronDown
          size={15}
          className={`transition-all duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {/* DROPDOWN */}

      {open && (
        <div
          className="
            absolute
            top-[50px]
            left-0

            rounded-[16px]

            border border-[#343431]

            bg-[#232320]

            overflow-hidden

            shadow-2xl

            z-50
          "
          style={{ width }}
        >
          {/* DEFAULT */}

          <button
            onClick={() => onSelect(defaultValue)}
            className="
              w-full
              h-[42px]

              px-4

              flex items-center

              text-[13px]

              text-[#CFC9C1]

              transition-all
            "
            style={
              {
                "--hover-bg": row.bg,
              } as React.CSSProperties
            }
            onMouseEnter={(e) => {
              e.currentTarget.style.background = row.bg;
              e.currentTarget.style.color = row.text;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "";
              e.currentTarget.style.color = "#CFC9C1";
            }}
          >
            {defaultValue}
          </button>

          {/* OPTIONS */}

          {options.map((item) => (
            <button
              key={item.label}
              onClick={() => onSelect(item.label)}
              className="
                w-full
                h-[42px]

                px-4

                flex items-center

                text-[13px]

                text-[#CFC9C1]

                transition-all
              "
              onMouseEnter={(e) => {
                e.currentTarget.style.background = row.bg;
                e.currentTarget.style.color = row.text;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "";
                e.currentTarget.style.color = "#CFC9C1";
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default FilterDropdown;
