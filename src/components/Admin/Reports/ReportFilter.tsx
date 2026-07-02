"use client";

import { useEffect, useRef, useState } from "react";

import { ChevronDown, Search, X, CalendarDays } from "lucide-react";

type Props = {
  filters: any;

  setFilters: any;
};

const typeOptions = ["All Reports", "Projects", "Teams", "People"];

const statusOptions = ["All Status", "Healthy", "At Risk", "Blocked"];

const timeOptions = ["All Time", "Today", "7 Days", "30 Days", "Custom"];

function ReportFilter({ filters, setFilters }: Props) {
  const [open, setOpen] = useState<string | null>(null);

  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function close(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(null);
      }
    }

    document.addEventListener("mousedown", close);

    return () => {
      document.removeEventListener("mousedown", close);
    };
  }, []);

  function Dropdown({ value, options, dropdownKey, onSelect }: any) {
    return (
      <div className="relative">
        <button
          onClick={() => setOpen(open === dropdownKey ? null : dropdownKey)}
          className="
            h-[44px]
            px-4

            rounded-[14px]

            border border-[#343431]

            bg-[#242421]

            flex items-center gap-2

            text-[#E7E1D8]
            text-[13px]
            font-medium

            hover:bg-[#2B2B27]

            transition-all
          "
        >
          <span>{value}</span>

          <ChevronDown size={14} className="text-[#7C766E]" />
        </button>

        {open === dropdownKey && (
          <div
            className="
              absolute

              top-[52px]
              left-0

              z-50

              min-w-[220px]

              rounded-[18px]

              border border-[#343431]

              bg-[#1E1E1C]

              p-2

              shadow-[0px_25px_80px_rgba(0,0,0,0.45)]
            "
          >
            {options.map((item: string) => (
              <button
                key={item}
                onClick={() => {
                  onSelect(item);

                  setOpen(null);
                }}
                className={`
                  w-full
                  h-[42px]

                  px-4

                  rounded-[12px]

                  text-left
                  text-[13px]

                  transition-all

                  ${
                    value === item
                      ? `
                        bg-[#313944]

                        text-[#DCE6FF]
                      `
                      : `
                        text-[#A29C93]

                        hover:bg-[#2A2A27]
                        hover:text-[#F5F3EF]
                      `
                  }
                `}
              >
                {item}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  const hasFilters =
    filters.type !== "All Reports" ||
    filters.status !== "All Status" ||
    filters.time !== "All Time" ||
    filters.search !== "";

  return (
    <div
      ref={ref}
      className="
        flex items-center justify-between
        gap-5 flex-wrap

        mt-2
      "
    >
      {/* LEFT */}

      <div className="flex items-center gap-3 flex-wrap">
        <Dropdown
          value={filters.type}
          options={typeOptions}
          dropdownKey="type"
          onSelect={(value: string) =>
            setFilters({
              ...filters,
              type: value,
            })
          }
        />

        <Dropdown
          value={filters.status}
          options={statusOptions}
          dropdownKey="status"
          onSelect={(value: string) =>
            setFilters({
              ...filters,
              status: value,
            })
          }
        />

        <Dropdown
          value={filters.time}
          options={timeOptions}
          dropdownKey="time"
          onSelect={(value: string) =>
            setFilters({
              ...filters,
              time: value,
            })
          }
        />

        {/* CUSTOM DATE */}

        {filters.time === "Custom" && (
          <input
            type="date"
            className="
              h-[44px]
              px-4

              rounded-[14px]

              border border-[#343431]

              bg-[#242421]

              text-[#F5F3EF]
              text-[13px]

              outline-none
            "
          />
        )}

        {/* CLEAR */}

        {hasFilters && (
          <button
            onClick={() =>
              setFilters({
                type: "All Reports",
                status: "All Status",
                time: "All Time",
                search: "",
              })
            }
            className="
              h-[44px]
              px-4

              rounded-[14px]

              text-[#A59F96]
              text-[13px]

              hover:bg-[#2B2323]
              hover:text-[#F28B82]

              flex items-center gap-2

              transition-all
            "
          >
            <X size={14} />
            Clear
          </button>
        )}
      </div>

      {/* SEARCH */}

      <div className="relative">
        <Search
          size={14}
          className="
            absolute

            left-4
            top-1/2

            -translate-y-1/2

            text-[#706961]
          "
        />

        <input
          value={filters.search}
          onChange={(e) =>
            setFilters({
              ...filters,
              search: e.target.value,
            })
          }
          placeholder="Search reports..."
          className="
            w-[260px]
            h-[46px]

            rounded-[14px]

            border border-[#343431]

            bg-[#242421]

            pl-10
            pr-4

            text-[#F5F3EF]
            text-[13px]

            placeholder:text-[#66615B]

            outline-none

            focus:border-[#4A5564]

            transition-all
          "
        />
      </div>
    </div>
  );
}

export default ReportFilter;
