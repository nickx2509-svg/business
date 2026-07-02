"use client";

import React from "react";
import {
  CheckCircle2,
  Clock3,
  AlertTriangle,
  User,
  Calendar,
  Target,
} from "lucide-react";
import { useTeamTasks } from "../../../../hook/manager/all-teams/useTeamTasks";
type Props = {
  teamId: any;
};
function ManagerTeamTasks({ teamId }: Props) {
  const { loading, summary, tasks } = useTeamTasks(teamId);

  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed",
  ).length;

  const activeTasks = tasks.filter(
    (task) => task.status !== "Completed",
  ).length;

  function getProgressColor(progress: number) {
    if (progress >= 90) return "#52C48A";
    if (progress >= 70) return "#6DB2F8";
    if (progress >= 50) return "#E8A030";

    return "#E86060";
  }

  function getPriorityStyle(priority: string) {
    switch (priority) {
      case "URGENT":
        return "bg-[rgba(232,96,96,0.12)] text-[#E87B7B]";

      case "HIGH":
        return "bg-[rgba(232,160,48,0.12)] text-[#F0B85A]";

      case "MEDIUM":
        return "bg-[rgba(109,178,248,0.12)] text-[#8ABEF5]";

      default:
        return "bg-[rgba(82,196,138,0.12)] text-[#73D29F]";
    }
  }
  function getStatusStyle(status: string) {
    switch (status) {
      case "VERIFIED":
      case "CLOSED":
        return "bg-[rgba(82,196,138,0.12)] text-[#73D29F]";

      case "PROOF_SUBMITTED":
        return "bg-[rgba(109,178,248,0.12)] text-[#8ABEF5]";

      case "BLOCKED":
        return "bg-[rgba(232,96,96,0.12)] text-[#E87B7B]";

      default:
        return "bg-[rgba(232,160,48,0.12)] text-[#F0B85A]";
    }
  }

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!summary) {
    return null;
  }

  return (
    <div className="space-y-5">
      {/* HEADER */}

      <div
        className="
          rounded-[20px]
          border border-[#2A2A27]
          bg-[#1B1B19]

          p-6
        "
      >
        <p className="text-[11px] uppercase tracking-[0.08em] text-[#66625D]">
          Team Tasks
        </p>

        <h2 className="mt-2 text-[26px] font-semibold text-[#F5F3EF]">
          Work Execution
        </h2>

        <p className="mt-2 text-[13px] text-[#77726B]">
          Monitor task progress, ownership and execution health.
        </p>
      </div>

      {/* KPI */}

      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-[18px] border border-[#2A2A27] bg-[#1B1B19] p-5">
          <Target size={18} className="text-[#8ABEF5]" />

          <p className="mt-4 text-[11px] uppercase text-[#66625D]">
            Total Tasks
          </p>

          <h3 className="mt-2 text-[28px] font-semibold text-[#F5F3EF]">
            {summary.totalTasks}
          </h3>
        </div>

        <div className="rounded-[18px] border border-[#2A2A27] bg-[#1B1B19] p-5">
          <Clock3 size={18} className="text-[#F0B85A]" />

          <p className="mt-4 text-[11px] uppercase text-[#66625D]">Active</p>

          <h3 className="mt-2 text-[28px] font-semibold text-[#F5F3EF]">
            {summary.activeTasks}
          </h3>
        </div>

        <div className="rounded-[18px] border border-[#2A2A27] bg-[#1B1B19] p-5">
          <CheckCircle2 size={18} className="text-[#73D29F]" />

          <p className="mt-4 text-[11px] uppercase text-[#66625D]">Completed</p>

          <h3 className="mt-2 text-[28px] font-semibold text-[#F5F3EF]">
            {summary.completedTasks}
          </h3>
        </div>
      </div>

      {/* TASK LIST */}

      <div className="space-y-3">
        {tasks.map((task) => (
          <div
            key={task.id}
            className="
              rounded-[18px]
              border border-[#2A2A27]
              bg-[#1B1B19]

              hover:bg-[#20201D]
              hover:border-[#3B3B36]

              transition-all

              p-5
            "
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-[15px] font-semibold text-[#F5F3EF]">
                  {task.title}
                </h3>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <div
                    className={`
                      px-3
                      h-[28px]
                      rounded-full
                      flex items-center
                      text-[11px]
                      font-medium
                      ${getPriorityStyle(task.priority)}
                    `}
                  >
                    {task.priority}
                  </div>

                  <div
                    className={`
                      px-3
                      h-[28px]
                      rounded-full
                      flex items-center
                      text-[11px]
                      font-medium
                      ${getStatusStyle(task.status)}
                    `}
                  >
                    {task.status}
                  </div>
                </div>
              </div>

              <AlertTriangle size={16} className="text-[#66625D]" />
            </div>

            {/* PROGRESS */}

            <div className="mt-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] uppercase tracking-[0.08em] text-[#66625D]">
                  Progress
                </span>

                <span className="text-[12px] text-[#D5D1CB]">
                  {task.progress ?? 0}%
                </span>
              </div>

              <div className="h-[8px] rounded-full bg-[#262623] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${task.progress ?? 0}%`,
                    background: getProgressColor(task.progress ?? 0),
                  }}
                />
              </div>
            </div>

            {/* FOOTER */}

            <div className="mt-5 flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-2">
                <User size={14} className="text-[#66625D]" />

                <span className="text-[13px] text-[#CFCBC4]">
                  {task.assignee?.name || "Unassigned"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-[#66625D]" />

                <span className="text-[13px] text-[#CFCBC4]">
                  Due{" "}
                  {task.dueDate
                    ? new Date(task.dueDate).toLocaleDateString()
                    : "-"}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ManagerTeamTasks;
