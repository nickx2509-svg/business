"use client";

import React from "react";
import {
  FolderKanban,
  User,
  Users,
  CalendarDays,
  Flag,
  ShieldAlert,
  CheckCircle2,
  Clock3,
  ListTodo,
  AlertTriangle,
} from "lucide-react";
import { useProjectOverview } from "../../../../hook/manager/projects/useProjectOverview";

type Props = {
  project: any;
};
function ProjectOverview({ project }: Props) {
  const { overview, metrics, information, timeline, loading } =
    useProjectOverview(project.id);
  return (
    <div className="space-y-6">
      {/* PROJECT SUMMARY */}

      <div
        className="
          rounded-[20px]
          border border-[#2A2A27]
          bg-[#1B1B19]

          p-6
        "
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <FolderKanban size={16} className="text-[#6DB2F8]" />

              <span
                className="
                  text-[11px]
                  uppercase
                  tracking-[0.08em]
                  text-[#6B6761]
                "
              >
                Project Overview
              </span>
            </div>

            <h2
              className="
                mt-3

                text-[24px]
                font-semibold

                text-[#F5F3EF]
              "
            >
              {overview?.name}{" "}
            </h2>

            <p
              className="
                mt-3

                max-w-[700px]

                text-[13px]

                leading-6

                text-[#7C7872]
              "
            >
              {overview?.description}
            </p>
          </div>

          <div
            className="
              px-4
              h-[34px]

              rounded-full

              bg-[rgba(232,96,96,0.12)]

              text-[#E87B7B]

              text-[12px]
              font-medium

              flex items-center
            "
          >
            {overview?.priority}
          </div>
        </div>
      </div>

      {/* METRICS */}

      <div className="grid grid-cols-4 gap-4">
        <div className="rounded-[18px] border border-[#2A2A27] bg-[#1B1B19] p-5">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={15} className="text-[#52C48A]" />

            <span className="text-[12px] text-[#76726C]">Progress</span>
          </div>

          <h3 className="mt-3 text-[28px] font-semibold text-[#F5F3EF]">
            {metrics?.progress ?? 0}%
          </h3>
        </div>

        <div className="rounded-[18px] border border-[#2A2A27] bg-[#1B1B19] p-5">
          <div className="flex items-center gap-2">
            <Users size={15} className="text-[#6DB2F8]" />

            <span className="text-[12px] text-[#76726C]">Members</span>
          </div>

          <h3 className="mt-3 text-[28px] font-semibold text-[#F5F3EF]">
            {metrics?.members ?? 0}
          </h3>
        </div>

        <div className="rounded-[18px] border border-[#2A2A27] bg-[#1B1B19] p-5">
          <div className="flex items-center gap-2">
            <ListTodo size={15} className="text-[#E8A030]" />

            <span className="text-[12px] text-[#76726C]">Total Tasks</span>
          </div>

          <h3 className="mt-3 text-[28px] font-semibold text-[#F5F3EF]">
            {metrics?.totalTasks ?? 0}
          </h3>
        </div>

        <div className="rounded-[18px] border border-[#2A2A27] bg-[#1B1B19] p-5">
          <div className="flex items-center gap-2">
            <AlertTriangle size={15} className="text-[#E86060]" />

            <span className="text-[12px] text-[#76726C]">Blocked</span>
          </div>

          <h3 className="mt-3 text-[28px] font-semibold text-[#F5F3EF]">
            {metrics?.blockedTasks ?? 0}
          </h3>
        </div>
      </div>

      {/* PROGRESS */}

      <div
        className="
          rounded-[20px]

          border border-[#2A2A27]

          bg-[#1B1B19]

          p-6
        "
      >
        <div className="flex items-center justify-between">
          <span className="text-[13px] text-[#7A756F]">Project Completion</span>

          <span className="text-[13px] font-medium text-[#E3DED6]">
            {metrics?.progress ?? 0}%
          </span>
        </div>

        <div className="mt-4 h-[8px] rounded-full bg-[#2B2B28] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#6DB2F8]"
            style={{
              width: `${metrics?.progress ?? 0}%`,
            }}
          />
        </div>
      </div>

      {/* INFO GRID */}

      <div className="grid grid-cols-2 gap-6">
        <div
          className="
            rounded-[20px]

            border border-[#2A2A27]

            bg-[#1B1B19]

            p-6
          "
        >
          <h3 className="text-[14px] font-medium text-[#F5F3EF]">
            Project Information
          </h3>

          <div className="mt-5 space-y-4">
            <Row
              icon={<User size={15} />}
              label="Manager"
              value={information?.manager || "-"}
            />

            <Row icon={<Users size={15} />} label="Team" value={project.team} />

            <Row
              icon={<Flag size={15} />}
              label="Department"
              value={information?.department || "-"}
            />

            <Row
              icon={<ShieldAlert size={15} />}
              label="Risk"
              value={overview?.risk || "-"}
            />
          </div>
        </div>

        <div
          className="
            rounded-[20px]

            border border-[#2A2A27]

            bg-[#1B1B19]

            p-6
          "
        >
          <h3 className="text-[14px] font-medium text-[#F5F3EF]">Timeline</h3>

          <div className="mt-5 space-y-4">
            <Row
              icon={<CalendarDays size={15} />}
              label="Created"
              value={
                timeline?.created
                  ? new Date(timeline.created).toLocaleDateString()
                  : "-"
              }
            />

            <Row
              icon={<CalendarDays size={15} />}
              label="Due Date"
              value={
                timeline?.dueDate
                  ? new Date(timeline.dueDate).toLocaleDateString()
                  : "-"
              }
            />

            <Row
              icon={<Clock3 size={15} />}
              label="Last Update"
              value={
                timeline?.lastUpdate
                  ? new Date(timeline.lastUpdate).toLocaleString()
                  : "-"
              }
            />

            <Row
              icon={<CheckCircle2 size={15} />}
              label="Status"
              value={timeline?.status || "-"}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-[#7A756F] text-[13px]">
        {icon}
        {label}
      </div>

      <span className="text-[13px] text-[#E2DDD5]">{value}</span>
    </div>
  );
}

export default ProjectOverview;
