// components/employee/focus/FocusDeadlineBar.tsx

"use client";

import { useEffect, useState } from "react";
import { FocusTask } from "../../../types/focus";
import {
  formatClockTime,
  getDeadlineState,
} from "../../../lib/dummy/FocusDeadline";

interface FocusDeadlineBarProps {
  task: FocusTask;
}

// Recomputes on a slow interval only — this is a progress indicator, not a
// stopwatch, so it never needs to re-render every second.
function FocusDeadlineBar({ task }: FocusDeadlineBarProps) {
  const [deadlineState, setDeadlineState] = useState(() =>
    getDeadlineState(task.startedAt, task.deadline),
  );

  useEffect(() => {
    setDeadlineState(getDeadlineState(task.startedAt, task.deadline));

    const interval = setInterval(() => {
      setDeadlineState(getDeadlineState(task.startedAt, task.deadline));
    }, 60000);

    return () => clearInterval(interval);
  }, [task.startedAt, task.deadline]);

  return (
    <div className="px-4 pt-3">
      <div className="mb-1.5 flex items-center justify-between text-[11px]">
        <span style={{ color: deadlineState.color }} className="font-medium">
          {deadlineState.label}
        </span>
        <span className="text-[#6E6A62]">
          Due {formatClockTime(task.deadline)}
        </span>
      </div>

      <div className="h-[5px] overflow-hidden rounded-full bg-[#201E1D]">
        <div
          className="h-full rounded-full transition-[width] duration-500 ease-out"
          style={{
            width: `${deadlineState.percent}%`,
            backgroundColor: deadlineState.color,
          }}
        />
      </div>

      <div className="mt-1.5 text-[10.5px] text-[#6E6A62]">
        Started {formatClockTime(task.startedAt)}
      </div>
    </div>
  );
}

export default FocusDeadlineBar;
