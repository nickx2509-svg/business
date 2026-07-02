"use client";

import React from "react";
import {
  Activity,
  CheckCircle2,
  UserPlus,
  AlertTriangle,
  FileText,
  Clock3,
  Shield,
} from "lucide-react";
import { useTeamActivity } from "../../../../hook/manager/all-teams/useTeamActivity";
type Props = {
  teamId: any;
};
function ManagerTeamActivity({ teamId }: Props) {
  const { data, loading } = useTeamActivity(teamId);

  if (loading) {
    return <div>Loading...</div>;
  }

  function getIcon(type: string) {
    switch (type) {
      case "TASK_COMPLETED":
      case "TASK_VERIFIED":
        return <CheckCircle2 size={18} className="text-[#73D29F]" />;

      case "TASK_ASSIGNED":
      case "TASK_CREATED":
        return <UserPlus size={18} className="text-[#8ABEF5]" />;

      case "TASK_BLOCKED":
      case "TASK_REJECTED":
      case "TASK_LATE_TRIGGERED":
        return <AlertTriangle size={18} className="text-[#F0B85A]" />;

      case "AI_RISK_FLAGGED":
        return <Shield size={18} className="text-[#B996FF]" />;

      default:
        return <Activity size={18} className="text-[#8ABEF5]" />;
    }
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
          Team Activity
        </p>

        <h2 className="mt-2 text-[26px] font-semibold text-[#F5F3EF]">
          Operational Timeline
        </h2>

        <p className="mt-2 text-[13px] text-[#77726B]">
          Monitor team actions, system events and operational changes.
        </p>
      </div>

      {/* STATS */}

      <div className="grid grid-cols-3 gap-4">
        <div
          className="
            rounded-[18px]
            border border-[#2A2A27]
            bg-[#1B1B19]

            p-5
          "
        >
          <p className="text-[11px] uppercase text-[#66625D]">Today</p>

          <h3 className="mt-2 text-[28px] font-semibold text-[#F5F3EF]">
            {data?.today ?? 0}
          </h3>
        </div>

        <div
          className="
            rounded-[18px]
            border border-[#2A2A27]
            bg-[#1B1B19]

            p-5
          "
        >
          <p className="text-[11px] uppercase text-[#66625D]">This Week</p>

          <h3 className="mt-2 text-[28px] font-semibold text-[#F5F3EF]">
            {data?.thisWeek ?? 0}
          </h3>
        </div>

        <div
          className="
            rounded-[18px]
            border border-[#2A2A27]
            bg-[#1B1B19]

            p-5
          "
        >
          <p className="text-[11px] uppercase text-[#66625D]">
            Critical Events
          </p>

          <h3 className="mt-2 text-[28px] font-semibold text-[#E87B7B]">
            {data?.criticalEvents ?? 0}
          </h3>
        </div>
      </div>

      {/* TIMELINE */}

      <div
        className="
          rounded-[20px]
          border border-[#2A2A27]
          bg-[#1B1B19]

          p-6
        "
      >
        <h3 className="text-[#F5F3EF] font-medium mb-8">Recent Activity</h3>

        <div className="space-y-8">
          {data?.activities.map((item) => (
            <div key={item.id} className="relative flex gap-5">
              {/* Timeline Line */}

              <div className="flex flex-col items-center">
                <div
                  className="
                    w-10
                    h-10

                    rounded-full

                    border border-[#343431]
                    bg-[#232320]

                    flex items-center justify-center
                  "
                >
                  {getIcon(item.type)}
                </div>

                <div
                  className="
                    mt-2
                    w-[1px]
                    flex-1

                    bg-[#2D2D2A]
                  "
                />
              </div>

              {/* Content */}

              <div className="flex-1 pb-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-[15px] font-medium text-[#F5F3EF]">
                    {item.title}
                  </h4>

                  <div className="flex items-center gap-2">
                    <Clock3 size={13} className="text-[#66625D]" />

                    <span className="text-[12px] text-[#77726B]">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                <p className="mt-2 text-[13px] leading-relaxed text-[#8A847D]">
                  {item.description}
                </p>

                <div className="mt-3">
                  <span
                    className="
                      text-[12px]
                      text-[#66625D]
                    "
                  >
                    Triggered by{" "}
                    <span className="text-[#CFCBC4]">{item.actor}</span>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ManagerTeamActivity;
