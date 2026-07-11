// components/employee/focus/FocusWidgetHeader.tsx

"use client";

import { Circle, Flame } from "lucide-react";
import { FocusPriority, FocusStatus, FocusTask } from "../../../types/focus";

const PRIORITY_STYLE: Record<
  FocusPriority,
  { bg: string; text: string; label: string }
> = {
  LOW: { bg: "rgba(111,156,119,0.14)", text: "#9AC4A2", label: "Low" },
  MEDIUM: { bg: "rgba(146,183,224,0.14)", text: "#92B7E0", label: "Medium" },
  HIGH: { bg: "rgba(217,119,88,0.16)", text: "#E0987C", label: "High" },
  CRITICAL: { bg: "rgba(173,98,89,0.18)", text: "#D3958D", label: "Critical" },
};

const STATUS_STYLE: Record<
  FocusStatus,
  { dot: string; text: string; label: string }
> = {
  IN_FOCUS: { dot: "#6F9C77", text: "#9AC4A2", label: "In focus" },
  PAUSED: { dot: "#B98A4F", text: "#DDAE73", label: "Paused" },
  PROOF_SUBMITTED: {
    dot: "#92B7E0",
    text: "#B9D3EE",
    label: "Awaiting review",
  },
};

interface FocusWidgetHeaderProps {
  task: FocusTask;
}

function FocusWidgetHeader({ task }: FocusWidgetHeaderProps) {
  const priority = PRIORITY_STYLE[task.priority];
  const status = STATUS_STYLE[task.status];

  return (
    <div className="px-4 pt-3.5 pb-1">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#807C74]">
          Current focus
        </span>

        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2 h-[19px] text-[10px] font-medium"
          style={{
            backgroundColor: "rgba(255,255,255,0.04)",
            color: status.text,
          }}
        >
          <Circle size={6} fill={status.dot} stroke="none" />
          {status.label}
        </span>
      </div>

      <h3 className="mt-1.5 truncate text-[14px] font-semibold text-[#EDEAE2]">
        {task.title}
      </h3>

      <div className="mt-1 flex items-center gap-2">
        <span className="truncate text-[12px] text-[#928D83]">
          {task.project}
        </span>
        <span
          className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 h-[18px] text-[10px] font-medium"
          style={{ backgroundColor: priority.bg, color: priority.text }}
        >
          <Flame size={9} />
          {priority.label}
        </span>
      </div>
    </div>
  );
}

export default FocusWidgetHeader;
