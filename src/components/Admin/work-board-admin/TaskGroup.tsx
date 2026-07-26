"use client";

import React, { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Ban,
  ClipboardList,
  PlayCircle,
  PauseCircle,
  FileSearch,
  Hourglass,
  BadgeCheck,
  XCircle,
  Archive,
} from "lucide-react";
import TaskRow from "./TaskRow";
import {
  TASK_STATUS_COLORS,
  TASK_STATUS_LABELS,
} from "../../../lib/task-status";
import type { WorkBoardTask } from "./work-board-dummy-data";

type Props = {
  title: string;
  tasks: WorkBoardTask[];
  search?: string;
  onOpenTask: (taskId: string) => void;
  role: string;
};

// Terminal / low-urgency groups start collapsed — an admin's eye should
// land on what needs a decision, not on what's already settled.
const TERMINAL_TITLES = new Set(["VERIFIED", "REJECTED", "CLOSED"]);

function getGroupIcon(status: string, size = 13) {
  switch (status) {
    case "QUEUED":
      return <ClipboardList size={size} />;
    case "COMMITTED":
      return <Hourglass size={size} />;
    case "IN_FOCUS":
      return <PlayCircle size={size} />;
    case "PAUSED":
      return <PauseCircle size={size} />;
    case "PROOF_SUBMITTED":
      return <FileSearch size={size} />;
    case "BLOCKED":
      return <Ban size={size} />;
    case "VERIFIED":
      return <BadgeCheck size={size} />;
    case "REJECTED":
      return <XCircle size={size} />;
    case "CLOSED":
      return <Archive size={size} />;
    default:
      return <ClipboardList size={size} />;
  }
}

function TaskGroup({ title, tasks, search = "", onOpenTask, role }: Props) {
  const defaultOpen = !TERMINAL_TITLES.has(title);
  const [open, setOpen] = useState(defaultOpen);

  useEffect(() => {
    if (!search.trim()) {
      setOpen(!TERMINAL_TITLES.has(title));
      return;
    }
    const searchValue = search.toLowerCase();
    const hasMatch = tasks.some(
      (task) =>
        task.title.toLowerCase().includes(searchValue) ||
        task.assignedTo.toLowerCase().includes(searchValue) ||
        task.teamName.toLowerCase().includes(searchValue) ||
        task.departmentName.toLowerCase().includes(searchValue),
    );
    setOpen(hasMatch);
  }, [search, tasks, title]);

  if (tasks.length === 0) return null;

  const accent = TASK_STATUS_COLORS[title] ?? "#8A8780";
  const label = TASK_STATUS_LABELS[title] || title;

  return (
    <div className="w-full">
      <button
        onClick={() => setOpen(!open)}
        className="group w-full min-h-[52px] px-5 rounded-[16px] border border-[#2F2F2C] bg-[#232320] hover:bg-[#2A2A27] hover:border-[#3B3B36] transition-all duration-200 flex items-center gap-3.5 cursor-pointer"
      >
        <span
          className="w-[26px] h-[26px] rounded-[8px] flex items-center justify-center flex-shrink-0"
          style={{ background: `${accent}18`, color: accent }}
        >
          {getGroupIcon(title)}
        </span>

        <span
          className="text-[11.5px] uppercase tracking-[0.08em] font-semibold"
          style={{ color: accent }}
        >
          {label}
        </span>

        <div className="flex-1 h-[1px] bg-[#2E2E2B]" />

        <div className="min-w-[24px] h-[22px] px-2 rounded-full bg-[#2C2C29] border border-[#383834] flex items-center justify-center">
          <span className="text-[10px] text-[#8A847D] font-medium">
            {tasks.length}
          </span>
        </div>

        <div className="w-[28px] h-[28px] rounded-full bg-[#2C2C29] border border-[#3A3A36] flex items-center justify-center group-hover:bg-[#343430] transition-all">
          {open ? (
            <ChevronDown size={12} className="text-[#7A756E]" />
          ) : (
            <ChevronRight size={12} className="text-[#7A756E]" />
          )}
        </div>
      </button>

      {open && (
        <div className="mt-4 pl-2 flex flex-col gap-4">
          {tasks.map((task) => (
            <TaskRow
              key={task.id}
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
