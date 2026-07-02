"use client";

import { useEffect, useState } from "react";

import { ChevronDown, ChevronRight } from "lucide-react";

import TaskRowEmployee from "./TaskRowEmployee";
import {
  TASK_STATUS_COLORS,
  TASK_STATUS_LABELS,
} from "../../../lib/task-status";

type Task = {
  _id: string;

  title: string;

  status: string;

  priority: string;

  unit?: string;

  deadline?: string;
};

type Props = {
  title: string;

  tasks: Task[];

  search?: string;

  onOpenTask: (taskId: string) => void;
  role: string;
};

function formatTitle(title: string) {
  return title.replaceAll("_", " ");
}

function TaskGroupEmployee({
  title,
  tasks,
  search = "",
  onOpenTask,
  role,
}: Props) {
  const defaultOpen = title !== "VERIFIED" && title !== "CLOSED";

  const [open, setOpen] = useState(defaultOpen);

  useEffect(() => {
    if (!search.trim()) {
      setOpen(defaultOpen);

      return;
    }

    const searchValue = search.toLowerCase();

    const hasMatch = tasks.some((task) => {
      return (
        task.title.toLowerCase().includes(searchValue) ||
        (task.unit ?? "").toLowerCase().includes(searchValue)
      );
    });

    setOpen(hasMatch);
  }, [search, tasks]);

  if (tasks.length === 0) return null;

  return (
    <div className="w-full">
      {/* ACCORDION */}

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
          className="
            w-[10px]
            h-[10px]
            rounded-full
            flex-shrink-0
          "
          style={{
            background: TASK_STATUS_COLORS[title],
          }}
        />

        {/* TITLE */}

        <span
          style={{
            background: TASK_STATUS_COLORS[title],
          }}
          className="
            text-[12px]

            uppercase

            tracking-[0.12em]

            font-semibold
          "
        >
          {TASK_STATUS_LABELS[title] || title}{" "}
        </span>

        {/* LINE */}

        <div className="flex-1 h-[1px] bg-[#31312D]" />

        {/* COUNT */}

        <div
          className="
            min-w-[34px]
            h-[28px]

            px-3

            rounded-full

            bg-[#2D2D2A]

            border border-[#3A3A36]

            flex items-center justify-center
          "
        >
          <span className="text-[11px] text-[#B5AFA7] font-semibold">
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
            <ChevronDown size={15} className="text-[#A39D95]" />
          ) : (
            <ChevronRight size={15} className="text-[#A39D95]" />
          )}
        </div>
      </button>

      {/* TASKS */}

      {open && (
        <div className="mt-4 pl-2 flex flex-col gap-3">
          {tasks.map((task) => (
            <TaskRowEmployee
              key={task._id}
              role={role}
              task={task}
              onOpen={onOpenTask}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default TaskGroupEmployee;
