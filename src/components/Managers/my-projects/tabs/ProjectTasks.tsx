"use client";

import React from "react";
import {
  CheckCircle2,
  Clock3,
  AlertTriangle,
  User,
  ListTodo,
  ArrowUpRight,
} from "lucide-react";
import { useManagerProjectTasks } from "../../../../hook/manager/projects/useManagerProjectTasks";

type Props = {
  project: any;
};
function ProjectTasks({ project }: Props) {
  const { summary, tasks, managerAttention, loading } = useManagerProjectTasks(
    project.id,
  );

  return (
    <div className="space-y-6">
      {/* TASK SUMMARY */}

      <div className="grid grid-cols-4 gap-4">
        <StatCard
          icon={<ListTodo size={16} />}
          value={summary?.totalTasks ?? 0}
          label="Total Tasks"
          color="#6DB2F8"
        />

        <StatCard
          icon={<CheckCircle2 size={16} />}
          value={summary?.completed ?? 0}
          label="Completed"
          color="#52C48A"
        />

        <StatCard
          icon={<Clock3 size={16} />}
          value={summary?.active ?? 0}
          label="Active"
          color="#E8A030"
        />

        <StatCard
          icon={<AlertTriangle size={16} />}
          value={summary?.blocked ?? 0}
          label="Blocked"
          color="#E86060"
        />
      </div>

      {/* TASK TABLE */}

      <div
        className="
          rounded-[20px]
          border border-[#2A2A27]
          bg-[#1B1B19]
          overflow-hidden
        "
      >
        <div
          className="
            px-6
            py-5
            border-b border-[#2A2A27]
          "
        >
          <h3
            className="
              text-[15px]
              font-semibold
              text-[#F5F3EF]
            "
          >
            Priority Tasks
          </h3>

          <p
            className="
              mt-1
              text-[12px]
              text-[#74706A]
            "
          >
            Tasks requiring management attention.
          </p>
        </div>

        <div>
          {tasks.map((task) => (
            <div
              key={task.id}
              className="
                px-6
                py-5

                border-b border-[#262623]

                hover:bg-[#20201D]

                transition-all
              "
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4
                    className="
                      text-[14px]
                      font-medium
                      text-[#F5F3EF]
                    "
                  >
                    {task.title}
                  </h4>

                  <div
                    className="
                      mt-2

                      flex
                      items-center
                      gap-2

                      text-[12px]
                      text-[#76716B]
                    "
                  >
                    <User size={13} />

                    <span>{task.assignee}</span>

                    <span>•</span>

                    <span>Due {task.dueDate}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <PriorityBadge priority={task.priority} />

                  <StatusBadge status={task.status} />
                </div>
              </div>

              {/* Progress */}

              <div className="mt-4">
                <div className="flex justify-between mb-2">
                  <span
                    className="
                      text-[11px]
                      uppercase
                      tracking-[0.08em]
                      text-[#6C6760]
                    "
                  >
                    Progress
                  </span>

                  <span
                    className="
                      text-[12px]
                      text-[#D9D4CC]
                    "
                  >
                    {task.progress}%
                  </span>
                </div>

                <div
                  className="
                    h-[6px]
                    rounded-full
                    bg-[#2A2A27]
                    overflow-hidden
                  "
                >
                  <div
                    style={{
                      width: `${task.progress}%`,
                    }}
                    className={`
                      h-full
                      rounded-full

                      ${
                        task.progress >= 80
                          ? "bg-[#52C48A]"
                          : task.progress >= 50
                            ? "bg-[#6DB2F8]"
                            : task.progress >= 30
                              ? "bg-[#E8A030]"
                              : "bg-[#E86060]"
                      }
                    `}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MANAGEMENT INSIGHT */}

      <div
        className="
          rounded-[20px]

          border border-[#2A2A27]

          bg-[#1B1B19]

          p-6
        "
      >
        <div className="flex items-center gap-2">
          <ArrowUpRight size={16} className="text-[#6DB2F8]" />

          <h3
            className="
              text-[15px]
              font-semibold
              text-[#F5F3EF]
            "
          >
            Manager Attention
          </h3>
        </div>

        <div className="mt-5 space-y-4">
          <Insight
            color="#E86060"
            text={`${managerAttention?.blocked ?? 0} tasks are currently blocked and require intervention.`}
          />

          <Insight
            color="#E8A030"
            text={`${managerAttention?.dueSoon ?? 0} tasks are approaching due dates this week.`}
          />

          <Insight
            color="#52C48A"
            text={`${managerAttention?.completed ?? 0} tasks have been completed successfully.`}
          />
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, value, label, color }: any) {
  return (
    <div
      className="
        rounded-[18px]

        border border-[#2A2A27]

        bg-[#1B1B19]

        p-5
      "
    >
      <div className="flex items-center gap-2" style={{ color }}>
        {icon}
      </div>

      <h3
        className="
          mt-3

          text-[26px]
          font-semibold

          text-[#F5F3EF]
        "
      >
        {value}
      </h3>

      <p
        className="
          mt-1

          text-[12px]

          text-[#77726B]
        "
      >
        {label}
      </p>
    </div>
  );
}

function PriorityBadge({ priority }: { priority: string }) {
  const styles = {
    Critical: "bg-[rgba(232,96,96,0.12)] text-[#E87B7B]",
    High: "bg-[rgba(232,160,48,0.12)] text-[#F0B85A]",
    Medium: "bg-[rgba(109,178,248,0.12)] text-[#8ABEF5]",
  };

  return (
    <div
      className={`
        px-3
        h-[28px]

        rounded-full

        flex items-center

        text-[11px]
        font-medium

        ${styles[priority as keyof typeof styles]}
      `}
    >
      {priority}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles = {
    "In Progress": "bg-[rgba(109,178,248,0.12)] text-[#8ABEF5]",

    Review: "bg-[rgba(232,160,48,0.12)] text-[#F0B85A]",

    Blocked: "bg-[rgba(232,96,96,0.12)] text-[#E87B7B]",
  };

  return (
    <div
      className={`
        px-3
        h-[28px]

        rounded-full

        flex items-center

        text-[11px]
        font-medium

        ${styles[status as keyof typeof styles]}
      `}
    >
      {status}
    </div>
  );
}

function Insight({ text, color }: { text: string; color: string }) {
  return (
    <div className="flex items-start gap-3">
      <div
        className="w-[8px] h-[8px] rounded-full mt-[6px]"
        style={{ background: color }}
      />

      <p
        className="
          text-[13px]

          leading-6

          text-[#C9C5BE]
        "
      >
        {text}
      </p>
    </div>
  );
}

export default ProjectTasks;
