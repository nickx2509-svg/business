"use client";

import React, { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Hourglass,
  PlayCircle,
  FileSearch,
  BadgeCheck,
} from "lucide-react";
import TaskRowEmployee from "./TaskRowEmployee";
import {
  EmployeeTask,
  getDepartmentColor,
  getPriorityStyle,
  STATUS_COLORS,
  STATUS_LABELS,
} from "./employee-task-data";

type Props = {
  title: string;
  tasks: EmployeeTask[];
  search?: string;
  onOpenTask: (taskId: string) => void;
  role: string;
};

function getGroupIcon(status: string, size = 13) {
  switch (status) {
    case "QUEUED":
      return <ClipboardList size={size} />;
    case "COMMITTED":
      return <Hourglass size={size} />;
    case "IN_FOCUS":
      return <PlayCircle size={size} />;
    case "PROOF_SUBMITTED":
      return <FileSearch size={size} />;
    case "VERIFIED":
      return <BadgeCheck size={size} />;
    default:
      return <ClipboardList size={size} />;
  }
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
    const value = search.toLowerCase();
    const hasMatch = tasks.some(
      (task) =>
        task.title.toLowerCase().includes(value) ||
        (task.unit ?? "").toLowerCase().includes(value) ||
        (task.department ?? "").toLowerCase().includes(value) ||
        (task.projectId?.title ?? "").toLowerCase().includes(value),
    );
    setOpen(hasMatch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, tasks, title]);

  if (tasks.length === 0) return null;

  const accent = STATUS_COLORS[title] ?? "#8A8780";
  const label = STATUS_LABELS[title] || title;

  return (
    <div className="w-full">
      <button
        onClick={() => setOpen(!open)}
        className="group w-full min-h-[56px] px-5 rounded-[18px] border border-[#2F2F2C] bg-[#232320] hover:bg-[#2A2A27] hover:border-[#3B3B36] transition-all duration-200 flex items-center gap-4 cursor-pointer"
      >
        <span
          className="w-[26px] h-[26px] rounded-[8px] flex items-center justify-center flex-shrink-0"
          style={{ background: `${accent}18`, color: accent }}
        >
          {getGroupIcon(title)}
        </span>

        <span
          className="text-[12px] uppercase tracking-[0.12em] font-semibold"
          style={{ color: accent }}
        >
          {label}
        </span>

        <div className="flex-1 h-[1px] bg-[#31312D]" />

        <div className="min-w-[34px] h-[28px] px-3 rounded-full bg-[#2D2D2A] border border-[#3A3A36] flex items-center justify-center">
          <span className="text-[11px] text-[#B5AFA7] font-semibold">
            {tasks.length}
          </span>
        </div>

        <div className="w-[30px] h-[30px] rounded-full bg-[#2C2C29] border border-[#3A3A36] flex items-center justify-center group-hover:bg-[#343430] transition-all">
          {open ? (
            <ChevronDown size={15} className="text-[#A39D95]" />
          ) : (
            <ChevronRight size={15} className="text-[#A39D95]" />
          )}
        </div>
      </button>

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
