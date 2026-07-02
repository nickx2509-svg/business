"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import ManagerTaskRow from "./ManagerTaskRow";

const STATUS_COLORS: Record<string, string> = {
  IN_FOCUS: "#9B80E8",
  QUEUED: "#8A8780",
  COMMITTED: "#D4A85A",
  PROOF_SUBMITTED: "#E8884A",
  BLOCKED: "#E8A030",
  VERIFIED: "#52C48A",
  REJECTED: "#E86060",
  CLOSED: "#5F5B55",
};

const STATUS_LABELS: Record<string, string> = {
  IN_FOCUS: "In Focus",
  QUEUED: "Queued",
  COMMITTED: "Committed",
  PROOF_SUBMITTED: "Awaiting Review",
  BLOCKED: "Blocked",
  VERIFIED: "Verified",
  REJECTED: "Rejected",
  CLOSED: "Closed",
};

type Task = {
  _id: string;
  title: string;
  status: string;
  priority: string;
  completionPercentage?: number;
  deadline?: string;

  assignedToUserId?: {
    _id: string;
    name: string;
  };

  projectId?: {
    title: string;
  };

  unit?: string;
};

type Props = {
  title: string;
  tasks: Task[];
  search?: string;
  onOpenTask: (taskId: string) => void;
  role: string;
};

function ManagerTaskGroup({
  title,
  tasks,
  search = "",
  onOpenTask,
  role,
}: Props) {
  const defaultOpen =
    title !== "VERIFIED" && title !== "CLOSED" && title !== "REJECTED";

  const [open, setOpen] = useState(defaultOpen);

  useEffect(() => {
    if (!search.trim()) {
      setOpen(defaultOpen);
      return;
    }

    const value = search.toLowerCase();

    const hasMatch = tasks.some((task) => {
      return (
        task.title.toLowerCase().includes(value) ||
        (task.assignedToUserId?.name || "").toLowerCase().includes(value) ||
        (task.unit || "").toLowerCase().includes(value)
      );
    });

    setOpen(hasMatch);
  }, [search, tasks]);

  if (tasks.length === 0) return null;

  return (
    <div className="w-full">
      {/* HEADER */}

      <button
        onClick={() => setOpen(!open)}
        className="
          group
          w-full
          min-h-[58px]
          px-5

          rounded-[18px]

          border border-[#2F2F2C]
          bg-[#232320]

          hover:bg-[#2A2A27]
          hover:border-[#3B3B36]

          transition-all

          flex items-center gap-4
        "
      >
        <div
          className="w-[8px] h-[8px] rounded-full"
          style={{
            background: STATUS_COLORS[title],
          }}
        />

        <span
          className="
            text-[11px]
            uppercase
            tracking-[0.10em]
            font-semibold
          "
          style={{
            color: STATUS_COLORS[title],
          }}
        >
          {STATUS_LABELS[title] || title}
        </span>

        <div className="flex-1 h-[1px] bg-[#2E2E2B]" />

        <div
          className="
            min-w-[28px]
            h-[24px]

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

        <div
          className="
            w-[30px]
            h-[30px]

            rounded-full

            bg-[#2C2C29]
            border border-[#3A3A36]

            flex items-center justify-center
          "
        >
          {open ? (
            <ChevronDown size={14} className="text-[#7A756E]" />
          ) : (
            <ChevronRight size={14} className="text-[#7A756E]" />
          )}
        </div>
      </button>

      {/* TASKS */}

      {open && (
        <div className="mt-3 pl-2 flex flex-col gap-3">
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
