"use client";

import React, { useState } from "react";
import {
  MoreHorizontal,
  Clock3,
  Eye,
  Pencil,
  Ban,
  CheckCheck,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useTaskActions } from "../../../hook/task/useTaskAction";
import { useCurrentUser } from "../../../hook/useCurrentUser";
import TaskActionButtons from "../../task/TaskActionButtons";
import { useRouter } from "next/navigation";
import TaskRowMenu from "../../task/TaskRowMenu";
import { TASK_STATUS_LABELS } from "../../../lib/task-status";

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
  projectId?: {
    title: string;
  } | null;

  completionPercentage?: number;

  expectedMinutes?: number;
};

type Props = {
  task: Task;
  onOpen: (taskId: string) => void;
  role: string;
};

const STATUS_COLORS: Record<string, string> = {
  IN_FOCUS: "#9B80E8",
  PROOF_SUBMITTED: "#E8884A",
  BLOCKED: "#E8A030",
  REJECTED: "#E86060",
  VERIFIED: "#52C48A",
  COMMITTED: "#D4A85A",
  QUEUED: "#8A8780",
  CLOSED: "#5F5B55",
};

function getPriorityStyles(priority: string) {
  switch (priority) {
    case "HIGH":
      return {
        bg: "rgba(232,96,96,0.12)",
        border: "rgba(232,96,96,0.18)",
        text: "#E86060",
      };

    case "MEDIUM":
      return {
        bg: "rgba(232,160,48,0.12)",
        border: "rgba(232,160,48,0.18)",
        text: "#E8A030",
      };

    default:
      return {
        bg: "rgba(82,196,138,0.12)",
        border: "rgba(82,196,138,0.18)",
        text: "#52C48A",
      };
  }
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function TaskRow({ task, onOpen, role }: Props) {
  const router = useRouter();

  const { user } = useCurrentUser();

  const isAssignedUser =
    task?.assignedToUserId?._id?.toString() === user?.id?.toString();
  const isAdmin = user?.role === "ADMIN";

  const isManager = user?.role === "MANAGER";

  const isEmployee = user?.role === "EMPLOYEE";
  const [openMenu, setOpenMenu] = useState(false);

  const priorityStyles = getPriorityStyles(task.priority);

  return (
    <div className="relative">
      <div
        onClick={() => onOpen(task._id)}
        className="
        group

        w-full

        min-h-[110px]
        py-4
        px-6

        rounded-[18px]

        border border-[#2E2E2B]

       bg-[#1C1C1A]
hover:bg-[#242421]

        hover:border-[#40403B]

        transition-all duration-200

        flex items-center justify-between

        cursor-pointer
      "
      >
        {/* ───────────────── LEFT ───────────────── */}

        <div className="flex items-center gap-4 min-w-0 flex-1">
          <div
            className="w-[10px] h-[10px] rounded-full flex-shrink-0"
            style={{
              background: STATUS_COLORS[task.status],
              boxShadow: `0 0 12px ${STATUS_COLORS[task.status]}`,
            }}
          />

          <div className="min-w-0">
            <h3
              className="
      text-[15px]
      font-semibold
      tracking-[-0.02em]
      text-[#F6F4F0]
      truncate
    "
            >
              {task.title}
            </h3>

            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className="text-[11px] text-[#9A948B]">
                {task.projectId?.title || "No Project"}
              </span>

              <div className="w-[3px] h-[3px] rounded-full bg-[#55524C]" />

              <span className="text-[11px] text-[#7F7A72]">
                {task.unit || "No Unit"}
              </span>

              <div className="w-[3px] h-[3px] rounded-full bg-[#55524C]" />

              <span className="text-[11px] text-[#7F7A72]">
                {task.assignedToUserId?.name || "Unassigned"}
              </span>
            </div>

            <div className="flex items-center gap-2 mt-3">
              <span
                className="
        px-2.5
        h-[24px]
        rounded-full
        border

        flex items-center

        text-[10px]
        font-medium

        bg-[rgba(232,136,74,0.10)]
        border-[rgba(232,136,74,0.20)]

        text-[#F0B084]
      "
              >
                {TASK_STATUS_LABELS[task.status]}{" "}
              </span>

              <div
                className="
        px-2.5
        h-[24px]
        rounded-full
        border

        flex items-center

        text-[10px]
        font-semibold
        tracking-[0.04em]
      "
                style={{
                  background: priorityStyles.bg,
                  borderColor: priorityStyles.border,
                  color: priorityStyles.text,
                }}
              >
                {task.priority}
              </div>
            </div>
          </div>
        </div>

        <div className="w-[220px] px-6">
          <div className="flex justify-between mb-2">
            <span className="text-[11px] text-[#7D7871]">Progress</span>

            <span className="text-[11px] text-[#B7B1AA]">
              {task.completionPercentage || 0}%
            </span>
          </div>

          <div className="h-[6px] rounded-full bg-[#32322F] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#6DB2F8]"
              style={{
                width: `${task.completionPercentage || 0}%`,
              }}
            />
          </div>
        </div>

        {/* ───────────────── RIGHT ───────────────── */}

        <div className="flex items-center gap-2 flex-shrink-0">
          {/* REVIEW BUTTON */} {/* REVIEW BUTTON */}
          <TaskActionButtons
            task={task}
            onSuccess={() => {
              router.refresh();
            }}
            role={role}
          />
          {/* PRIORITY */}
          <div
            className="
            px-2.5
            h-[24px]
            rounded-full
            border
            flex items-center
            text-[10px]
            font-semibold
            tracking-[0.04em]
          "
            style={{
              background: priorityStyles.bg,
              borderColor: priorityStyles.border,
              color: priorityStyles.text,
            }}
          >
            {task.priority}
          </div>
          {/* DEADLINE */}
          <div className="flex items-center gap-1 text-[#5F5B55]">
            <Clock3 size={11} />

            <span className="text-[11px] font-medium">
              {task.deadline
                ? new Date(task.deadline).toLocaleDateString()
                : "No Deadline"}{" "}
            </span>
          </div>
          <div
            className="
    px-3

    h-[24px]

    rounded-full

    bg-[rgba(155,128,232,0.10)]

    border border-[rgba(155,128,232,0.18)]

    flex items-center

    text-[10px]
    font-medium

    text-[#C5B0FF]
  "
          >
            {Math.round((task.expectedMinutes || 0) / 60)}h
          </div>
          {/* MENU */}
          <TaskRowMenu task={task} role={role} />
        </div>
      </div>
    </div>
  );
}

export default TaskRow;
