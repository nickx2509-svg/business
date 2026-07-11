// components/employee/focus/FocusWidgetCard.tsx

"use client";

import type { PointerEvent as ReactPointerEvent } from "react";
import { GripVertical, Minus } from "lucide-react";
import { FocusTask } from "../../../types/focus";

import FocusWidgetHeader from "./FocusWidgetHeader";
import FocusDeadlineBar from "./FocusDeadlineBar";
import FocusWidgetActions from "./FocusWidgetActions";
import { getDeadlineState } from "../../../lib/dummy/FocusDeadline";

interface DragHandleProps {
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerUp: (event: ReactPointerEvent<HTMLDivElement>) => void;
}

interface FocusWidgetCardProps {
  task: FocusTask;
  onCollapse: () => void;
  onPause: () => void;
  onResume: () => void;
  onSubmitProof: () => void;
  dragHandleProps: DragHandleProps;
}

function FocusWidgetCard({
  task,
  onCollapse,
  onPause,
  onResume,
  onSubmitProof,
  dragHandleProps,
}: FocusWidgetCardProps) {
  const isOverdue =
    getDeadlineState(task.startedAt, task.deadline).tier === "overdue";

  return (
    <div
      className="w-[320px] max-w-[360px] rounded-[12px] shadow-[0_8px_24px_rgba(0,0,0,0.28)]"
      style={{
        backgroundColor: "#2C2C2B",
        border: `1px solid ${isOverdue ? "#7A3730" : "#3A3938"}`,
      }}
    >
      <div
        {...dragHandleProps}
        className="flex cursor-grab items-center justify-between px-3 pt-2 active:cursor-grabbing"
      >
        <GripVertical size={13} className="text-[#54514B]" />
        <button
          type="button"
          onClick={onCollapse}
          aria-label="Collapse widget"
          className="rounded-[6px] p-1 text-[#807C74] hover:bg-[#3A3938] hover:text-[#EDEAE2] transition-colors duration-100"
        >
          <Minus size={13} />
        </button>
      </div>

      <FocusWidgetHeader task={task} />

      <div className="mx-4 mt-2 h-px bg-[#3A3938]" />

      <FocusDeadlineBar task={task} />

      <FocusWidgetActions
        task={task}
        onPause={onPause}
        onResume={onResume}
        onSubmitProof={onSubmitProof}
      />
    </div>
  );
}

export default FocusWidgetCard;
