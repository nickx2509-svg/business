"use client";

import React from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  FileCheck,
  User,
  ArrowUpRight,
} from "lucide-react";

function ManagerActivityTab() {
  const metrics = {
    completedToday: 14,
    proofSubmitted: 7,
    blockedTasks: 3,
    overdueTasks: 5,
  };

  const activity = [
    {
      icon: CheckCircle2,
      color: "#52C48A",
      title: "Landing Page Completed",
      user: "Riya Sharma",
      time: "12 min ago",
      detail: "Task moved to VERIFIED",
    },

    {
      icon: FileCheck,
      color: "#E8A030",
      title: "Proof Submitted",
      user: "Ahmed Khan",
      time: "28 min ago",
      detail: "Waiting for manager review",
    },

    {
      icon: AlertTriangle,
      color: "#E86060",
      title: "Task Blocked",
      user: "Priya Patel",
      time: "47 min ago",
      detail: "Dependency from Design Team",
    },

    {
      icon: Clock3,
      color: "#6DB2F8",
      title: "Progress Updated",
      user: "James Park",
      time: "1 hr ago",
      detail: "Progress increased from 40% → 68%",
    },

    {
      icon: User,
      color: "#9B80E8",
      title: "Task Reassigned",
      user: "Manager",
      time: "2 hrs ago",
      detail: "Moved ownership to Sara Khan",
    },
  ];

  return (
    <div className="space-y-6">
      {/* COMMAND CENTER */}

      <div
        className="
          rounded-[24px]
          border border-[#32322F]
          bg-[#262624]
          p-6
        "
      >
        <div className="flex items-center gap-3">
          <Activity
            size={18}
            className="text-[#6DB2F8]"
          />

          <div>
            <p className="text-[#6DB2F8] text-[11px] uppercase tracking-[0.08em]">
              Team Pulse
            </p>

            <h2 className="text-[#F5F3EF] text-[20px] font-semibold mt-1">
              Live Activity Monitor
            </h2>
          </div>
        </div>

        <p className="mt-4 text-[#8A847D] text-[13px] leading-relaxed">
          Track execution velocity, blockers,
          proof submissions and delivery risks
          across the team.
        </p>
      </div>

      {/* KPI ROW */}

      <div className="grid grid-cols-4 gap-4">
        <div className="rounded-[20px] border border-[#32322F] bg-[#262624] p-5">
          <p className="text-[#7D7871] text-[11px] uppercase">
            Completed
          </p>

          <h3 className="mt-3 text-[28px] font-semibold text-[#52C48A]">
            {metrics.completedToday}
          </h3>

          <p className="text-[#8A847D] text-[12px] mt-2">
            Today
          </p>
        </div>

        <div className="rounded-[20px] border border-[#32322F] bg-[#262624] p-5">
          <p className="text-[#7D7871] text-[11px] uppercase">
            Review Queue
          </p>

          <h3 className="mt-3 text-[28px] font-semibold text-[#E8A030]">
            {metrics.proofSubmitted}
          </h3>

          <p className="text-[#8A847D] text-[12px] mt-2">
            Awaiting Review
          </p>
        </div>

        <div className="rounded-[20px] border border-[#32322F] bg-[#262624] p-5">
          <p className="text-[#7D7871] text-[11px] uppercase">
            Blocked
          </p>

          <h3 className="mt-3 text-[28px] font-semibold text-[#E86060]">
            {metrics.blockedTasks}
          </h3>

          <p className="text-[#8A847D] text-[12px] mt-2">
            Need Attention
          </p>
        </div>

        <div className="rounded-[20px] border border-[#32322F] bg-[#262624] p-5">
          <p className="text-[#7D7871] text-[11px] uppercase">
            Overdue
          </p>

          <h3 className="mt-3 text-[28px] font-semibold text-[#9B80E8]">
            {metrics.overdueTasks}
          </h3>

          <p className="text-[#8A847D] text-[12px] mt-2">
            Past Deadline
          </p>
        </div>
      </div>

      {/* MANAGER ALERTS */}

      <div
        className="
          rounded-[24px]
          border border-[rgba(232,96,96,0.15)]
          bg-[rgba(232,96,96,0.05)]
          p-5
        "
      >
        <div className="flex items-center gap-2">
          <AlertTriangle
            size={16}
            className="text-[#E86060]"
          />

          <span className="text-[#F5F3EF] font-medium">
            Manager Attention Required
          </span>
        </div>

        <div className="mt-4 space-y-3">
          <div className="text-[#D5CDC5] text-[13px]">
            • 3 blocked tasks waiting for
            dependency resolution
          </div>

          <div className="text-[#D5CDC5] text-[13px]">
            • 2 proof submissions pending
            for more than 24 hours
          </div>

          <div className="text-[#D5CDC5] text-[13px]">
            • Engineering workload exceeds
            team average by 18%
          </div>
        </div>
      </div>

      {/* ACTIVITY FEED */}

      <div
        className="
          rounded-[24px]
          border border-[#32322F]
          bg-[#262624]
          p-6
        "
      >
        <div className="flex items-center justify-between">
          <h3 className="text-[#F5F3EF] font-semibold text-[16px]">
            Activity Feed
          </h3>

          <span className="text-[#8A847D] text-[12px]">
            Last 24 Hours
          </span>
        </div>

        <div className="mt-6 space-y-4">
          {activity.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={index}
                className="
                  rounded-[18px]
                  border border-[#32322F]
                  bg-[#232320]
                  p-4
                "
              >
                <div className="flex items-start gap-4">
                  <div
                    className="
                      w-[38px]
                      h-[38px]
                      rounded-[12px]
                      flex items-center justify-center
                    "
                    style={{
                      background: `${item.color}15`,
                    }}
                  >
                    <Icon
                      size={18}
                      style={{
                        color: item.color,
                      }}
                    />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[#F5F3EF] text-[14px] font-medium">
                        {item.title}
                      </h4>

                      <span className="text-[#6F6A63] text-[12px]">
                        {item.time}
                      </span>
                    </div>

                    <p className="mt-1 text-[#A49E96] text-[13px]">
                      {item.detail}
                    </p>

                    <p className="mt-2 text-[#6DB2F8] text-[12px]">
                      {item.user}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* INSIGHTS */}

      <div
        className="
          rounded-[24px]
          border border-[#32322F]
          bg-[#262624]
          p-6
        "
      >
        <div className="flex items-center gap-2">
          <ArrowUpRight
            size={16}
            className="text-[#52C48A]"
          />

          <h3 className="text-[#F5F3EF] font-semibold">
            AI Insights
          </h3>
        </div>

        <div className="mt-5 space-y-4">
          <div className="rounded-[16px] bg-[#232320] border border-[#32322F] p-4">
            <p className="text-[#52C48A] text-[13px]">
              Delivery velocity increased by
              12% compared to last week.
            </p>
          </div>

          <div className="rounded-[16px] bg-[#232320] border border-[#32322F] p-4">
            <p className="text-[#E8A030] text-[13px]">
              Design team review queue is
              growing and may cause delays.
            </p>
          </div>

          <div className="rounded-[16px] bg-[#232320] border border-[#32322F] p-4">
            <p className="text-[#6DB2F8] text-[13px]">
              Highest performer today:
              Riya Sharma completed 4 tasks.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ManagerActivityTab;