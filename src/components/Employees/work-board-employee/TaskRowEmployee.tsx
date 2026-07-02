"use client";

import { useState } from "react";

import { Clock3, Pause, Play, Send } from "lucide-react";
import TaskRowMenu from "../../task/TaskRowMenu";
import TaskActionButtons from "../../task/TaskActionButtons";
import { useRouter } from "next/navigation";

type Task = {
  _id: string;

  title: string;

  status: string;

  priority: string;

  deadline?: string;

  unit?: string;

  progress?: number;
};

type Props = {
  task: Task;

  onOpen: (taskId: string) => void;
  role: string;
};

const STATUS_COLORS: Record<string, string> = {
  IN_FOCUS: "#9B80E8",

  QUEUED: "#8A8780",

  COMMITTED: "#D4A85A",

  PROOF_SUBMITTED: "#E8884A",

  VERIFIED: "#52C48A",

  BLOCKED: "#E8A030",

  REJECTED: "#E86060",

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

function TaskRowEmployee({ task, onOpen, role }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const priorityStyles = getPriorityStyles(task.priority);

  async function fakeAction() {
    setLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 1000));

    setLoading(false);
  }

  return (
    <div
      onClick={() => onOpen(task._id)}
      className="
        group

        w-full

        min-h-[110px]
        py-4
        px-6

        rounded-[18px]

        border border-[#2A2A27]
                      bg-[#1B1B19]
                      hover:bg-[#20201D]
          hover:border-[#3B3B36]

        transition-all duration-200

        flex items-center justify-between

        cursor-pointer
      "
    >
      {/* LEFT */}

      <div className="flex items-center gap-5 min-w-0">
        {/* STATUS */}

        <div
          className="
            w-[10px]
            h-[10px]

            rounded-full

            flex-shrink-0
          "
          style={{
            background: STATUS_COLORS[task.status],
          }}
        />

        {/* CONTENT */}

        <div className="min-w-0">
          <h3
            className="
              text-[15px]

              font-semibold

              text-[#F5F3EF]

              truncate
            "
          >
            {task.title}
          </h3>

          <div className="flex items-center gap-2 mt-2">
            <span className="text-[13px] text-[#8A847D]">
              {task.unit ?? "No Unit"}
            </span>

            <div className="w-[4px] h-[4px] rounded-full bg-[#504E4A]" />

            <span className="text-[13px] text-[#706B65]">
              {task.status.replaceAll("_", " ")}
            </span>
          </div>
        </div>
        <div className="mt-3">
          <div className="flex justify-between mb-2">
            <span className="text-[11px] text-[#7D7871]">Progress</span>

            <span className="text-[11px] text-[#B7B1AA]">
              {task?.progress || 0}%
            </span>
          </div>

          <div className="h-[6px] rounded-full bg-[#32322F] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#6DB2F8]"
              style={{
                width: `${task.progress || 0}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* RIGHT */}

      <div className="flex items-center gap-3 flex-shrink-0">
        {/* ACTIONS */}
        <TaskActionButtons
          task={task}
          onSuccess={() => {
            router.refresh;
          }}
          role={role}
        />

        {/* PRIORITY */}

        <div
          style={{
            background: priorityStyles.bg,

            borderColor: priorityStyles.border,

            color: priorityStyles.text,
          }}
          className="
            px-3

            h-[30px]

            rounded-full

            border

            flex items-center

            text-[11px]
            font-semibold
          "
        >
          {task.priority}
        </div>

        {/* DEADLINE */}

        <div className="flex items-center gap-1.5 text-[#6A655F]">
          <Clock3 size={13} />

          <span className="text-[12px] font-medium">
            {task.deadline
              ? new Date(task.deadline).toLocaleDateString()
              : "No Deadline"}
          </span>
        </div>
        <TaskRowMenu task={task} role={role} />
      </div>
    </div>
  );
}

export default TaskRowEmployee;
