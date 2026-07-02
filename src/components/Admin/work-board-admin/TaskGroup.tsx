"use client";

import React, { useEffect, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import TaskRow from "./TaskRow";
import {
  TASK_STATUS_COLORS,
  TASK_STATUS_LABELS,
} from "../../../lib/task-status";
type Task = {
  _id: string;
  title: string;
  status: string;
  priority: string;

  assignedToUserId?: {
    _id: string;
    name: string;
  } | null;
  deadline?: string | null;

  unit?: string;

  assignee?: string;
};

type Props = {
  title: string;
  tasks: Task[];
  search?: string;
  onOpenTask: (taskId: string) => void;
  role: string;
};

const GROUP_COLORS: Record<string, string> = {
  IN_FOCUS: "#9B80E8",
  PROOF_SUBMITTED: "#E8884A",
  BLOCKED: "#E8A030",
  REJECTED: "#E86060",
  VERIFIED: "#52C48A",
  COMMITTED: "#D4A85A",
  QUEUED: "#8A8780",
  CLOSED: "#5F5B55",
};

function formatTitle(title: string) {
  return title.replaceAll("_", " ");
}

function TaskGroup({ title, tasks, search = "", onOpenTask, role }: Props) {
  const defaultOpen =
    title !== "VERIFIED" && title !== "CLOSED" && title !== "REJECTED";

  const [open, setOpen] = useState(defaultOpen);

  // ─────────────────────────────────────
  // AUTO OPEN WHEN SEARCH MATCHES
  // ─────────────────────────────────────

  useEffect(() => {
    const defaultOpen =
      title !== "VERIFIED" && title !== "CLOSED" && title !== "REJECTED";

    if (!search.trim()) {
      setOpen(defaultOpen);
      return;
    }

    const searchValue = search.toLowerCase();

    const hasMatch = tasks.some((task) => {
      return (
        task.title.toLowerCase().includes(searchValue) ||
        (task.assignedToUserId?.name ?? "")
          .toLowerCase()
          .includes(searchValue) ||
        (task.unit ?? "").toLowerCase().includes(searchValue)
      );
    });
    setOpen(hasMatch);
  }, [search, tasks, title]);

  if (tasks.length === 0) return null;

  return (
    <div className="w-full">
      {/* ── ACCORDION HEADER ───────────────── */}

      <button
        onClick={() => setOpen(!open)}
        className="
          group

          w-full

          min-h-[56px]

          px-5

          rounded-[18px]

          border border-[#2F2F2C]

          bg-[#232320]

          hover:bg-[#2A2A27]

          hover:border-[#3B3B36]

          transition-all duration-200

          flex items-center gap-4

          cursor-pointer
        "
      >
        {/* STATUS DOT */}

        <div
          className="w-[8px] h-[8px] rounded-full flex-shrink-0"
          style={{
            background: TASK_STATUS_COLORS[title],
          }}
        />

        {/* TITLE */}

        <span
          className="
            text-[11px]
            uppercase
            tracking-[0.08em]
            font-semibold
          "
          style={{
            background: TASK_STATUS_COLORS[title],
          }}
        >
          {TASK_STATUS_LABELS[title] || title}{" "}
        </span>

        {/* LINE */}

        <div className="flex-1 h-[1px] bg-[#2E2E2B]" />

        {/* COUNT */}

        <div
          className="
            min-w-[24px]
            h-[22px]
            px-2
            rounded-full
            bg-[#2C2C29]
            border border-[#383834]
            flex items-center justify-center
          "
        >
          <span className="text-[10px] text-[#8A847D] font-medium">
            {tasks.length}
          </span>
        </div>

        {/* CHEVRON */}

        <div
          className="
            w-[30px]
            h-[30px]

            rounded-full

            bg-[#2C2C29]

            border border-[#3A3A36]

            flex items-center justify-center

            group-hover:bg-[#343430]

            transition-all
          "
        >
          {open ? (
            <ChevronDown size={13} className="text-[#7A756E]" />
          ) : (
            <ChevronRight size={13} className="text-[#7A756E]" />
          )}
        </div>
      </button>

      {/* ── TASK ROWS ───────────────── */}

      {open && (
        <div className="mt-3 pl-2 flex flex-col gap-3">
          {tasks.map((task) => (
            <TaskRow
              key={task._id}
              task={task}
              role={role}
              onOpen={onOpenTask}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default TaskGroup;
