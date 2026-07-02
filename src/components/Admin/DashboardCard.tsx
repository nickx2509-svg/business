"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";

type Props = {
  value: string | number;
  title: string;
  options: string[];
  subtitle?: string;
  subtitleType?: string;
  selected: string;
  onChange: (value: string) => void;
};

export default function DashboardCard({
  value,
  title,
  options,
  subtitle,
  subtitleType,
  selected,
  onChange,
}: Props) {
  const subtitleColor =
    subtitleType === "danger"
      ? "text-red-400"
      : subtitleType === "warning"
        ? "text-yellow-400"
        : subtitleType === "success"
          ? "text-green-400"
          : "text-[#A8A29E]";

  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  return (
    <div
      ref={dropdownRef}
      className="
        h-[180px]
        rounded-2xl
        border
        border-default
        bg-[#2A2A27]
        p-5
        relative
      "
    >
      <div className="h-full flex flex-col">
        {" "}
        <div className="flex flex-row items-center justify-between">
          <p className="text-xs text-[#A8A29E]">{title}</p>
          <button
            onClick={() => setOpen(!open)}
            className="
      h-8
      w-8
      rounded-lg
      hover:bg-[#171714]
      flex
      items-center
      justify-center
    "
          >
            <ChevronDown size={16} />
          </button>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center">
          <h2 className="text-5xl font-heading">{value}</h2>

          <p className={`mt-2 text-sm ${subtitleColor}`}>{subtitle}</p>
        </div>
      </div>

      {open && (
        <div
          className="
            absolute
            top-12
            right-5
            w-40
            bg-[#1E1E1E]
            border
            border-default
            rounded-xl
            overflow-hidden
            z-50
          "
        >
          {options.map((item) => (
            <button
              key={item}
              onClick={() => {
                onChange(item);
                setOpen(false);
              }}
              className="
                w-full
                px-4
                py-2
                text-left
                hover:bg-[#438BF7]
              "
            >
              {item}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
