"use client";

import React, { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Hourglass,
  PlayCircle,
  FileSearch,
  Ban,
  BadgeCheck,
  XCircle,
  Archive,
} from "lucide-react";
import ManagerTaskRow from "./ManagerTaskRow";
import { ManagerTask, STATUS_COLORS, STATUS_LABELS } from "./manager-task-data";

type Props = {
  title: string;
  tasks: ManagerTask[];
  search?: string;
  onOpenTask: (taskId: string) => void;
  role: string;
};

const TERMINAL_TITLES = new Set(["VERIFIED", "REJECTED", "CLOSED"]);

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

function ManagerTaskGroup({
  title,
  tasks,
  search = "",
  onOpenTask,
  role,
}: Props) {
  const defaultOpen = !TERMINAL_TITLES.has(title);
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
        (task.assignedToUserId?.name || "").toLowerCase().includes(value) ||
        (task.unit || "").toLowerCase().includes(value) ||
        (task.projectId?.title || "").toLowerCase().includes(value),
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
        className="group w-full min-h-[58px] px-5 rounded-[18px] border border-[#2F2F2C] bg-[#232320] hover:bg-[#2A2A27] hover:border-[#3B3B36] transition-all duration-200 flex items-center gap-3.5 cursor-pointer"
      >
        <span
          className="w-[28px] h-[28px] rounded-[8px] flex items-center justify-center flex-shrink-0"
          style={{ background: `${accent}18`, color: accent }}
        >
          {getGroupIcon(title)}
        </span>

        <span
          className="text-[11px] uppercase tracking-[0.10em] font-semibold"
          style={{ color: accent }}
        >
          {label}
        </span>

        <div className="flex-1 h-[1px] bg-[#2E2E2B]" />

        <div className="min-w-[28px] h-[24px] px-2 rounded-full bg-[#2C2C29] border border-[#383834] flex items-center justify-center">
          <span className="text-[10px] text-[#8A847D] font-medium">
            {tasks.length}
          </span>
        </div>

        <div className="w-[30px] h-[30px] rounded-full bg-[#2C2C29] border border-[#3A3A36] flex items-center justify-center group-hover:bg-[#343430] transition-all">
          {open ? (
            <ChevronDown size={14} className="text-[#7A756E]" />
          ) : (
            <ChevronRight size={14} className="text-[#7A756E]" />
          )}
        </div>
      </button>

      {open && (
        <div className="mt-4 pl-2 flex flex-col gap-4">
          {tasks.map((task) => (
            <ManagerTaskRow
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

export default ManagerTaskGroup;
