"use client";

import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  User,
  Activity,
  ArrowRight,
} from "lucide-react";

function ManagerOverviewTab() {
  const task = {
    title: "Build Marketing Landing Page",
    progress: 73,
    status: "ON_TRACK",
    priority: "HIGH",
    assignedTo: "Riya Sharma",

    estimatedHours: 12,
    loggedHours: 8,

    workload: 14,
    completedThisWeek: 9,

    deadline: "Tomorrow",
  };

  const risks = [
    "Deadline approaching within 24 hours",
    "Progress below expected pace",
  ];

  const activity = [
    "Progress updated to 73%",
    "Homepage section completed",
    "New screenshot uploaded",
    "Task moved to IN_FOCUS",
  ];

  return (
    <div className="space-y-6">
      {/* HEALTH */}

      <div
        className="
          rounded-[26px]
          border border-[rgba(82,196,138,0.18)]
          bg-[rgba(82,196,138,0.06)]
          p-6
        "
      >
        <div className="flex items-center gap-3">
          <CheckCircle2 size={20} className="text-[#52C48A]" />

          <div>
            <p className="text-[#7EDBA8] text-[12px] uppercase tracking-wider">
              Task Health
            </p>

            <h2 className="text-[#F5F3EF] text-[22px] font-semibold mt-1">
              On Track
            </h2>

            <p className="text-[#8FA18F] text-[13px] mt-2">
              Task is progressing normally and expected to finish before
              deadline.
            </p>
          </div>
        </div>
      </div>

      {/* TASK DETAILS */}

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-[22px] border border-[#32322F] bg-[#262624] p-5">
          <p className="text-[#7D7871] text-[11px] uppercase">Task</p>

          <h3 className="text-[#F5F3EF] font-medium mt-2">{task.title}</h3>
        </div>

        <div className="rounded-[22px] border border-[#32322F] bg-[#262624] p-5">
          <p className="text-[#7D7871] text-[11px] uppercase">Deadline</p>

          <h3 className="text-[#F5F3EF] font-medium mt-2">{task.deadline}</h3>
        </div>
      </div>

      {/* PROGRESS */}

      <div
        className="
          rounded-[26px]
          border border-[#32322F]
          bg-[#262624]
          p-6
        "
      >
        <div className="flex justify-between mb-4">
          <h3 className="text-[#F5F3EF] font-semibold">Execution Progress</h3>

          <span className="text-[#6DB2F8] font-medium">{task.progress}%</span>
        </div>

        <div className="h-[8px] rounded-full bg-[#32322F] overflow-hidden">
          <div
            className="h-full bg-[#6DB2F8] rounded-full"
            style={{
              width: `${task.progress}%`,
            }}
          />
        </div>

        <div className="grid grid-cols-2 gap-4 mt-6">
          <div>
            <p className="text-[#7D7871] text-[12px]">Estimated</p>

            <h4 className="text-[#F5F3EF] mt-1">{task.estimatedHours}h</h4>
          </div>

          <div>
            <p className="text-[#7D7871] text-[12px]">Logged</p>

            <h4 className="text-[#F5F3EF] mt-1">{task.loggedHours}h</h4>
          </div>
        </div>
      </div>

      {/* OWNER */}

      <div className="grid grid-cols-2 gap-4">
        <div
          className="
            rounded-[22px]
            border border-[#32322F]
            bg-[#262624]
            p-5
          "
        >
          <div className="flex items-center gap-2">
            <User size={16} className="text-[#6DB2F8]" />

            <span className="text-[#F5F3EF] font-medium">Owner</span>
          </div>

          <h3 className="mt-4 text-[#F5F3EF]">{task.assignedTo}</h3>
        </div>

        <div
          className="
            rounded-[22px]
            border border-[#32322F]
            bg-[#262624]
            p-5
          "
        >
          <div className="flex items-center gap-2">
            <Activity size={16} className="text-[#52C48A]" />

            <span className="text-[#F5F3EF] font-medium">Workload</span>
          </div>

          <h3 className="mt-4 text-[#F5F3EF]">{task.workload} Tasks</h3>

          <p className="mt-2 text-[#8A847D] text-[13px]">
            {task.completedThisWeek} completed this week
          </p>
        </div>
      </div>

      {/* RISKS */}

      <div
        className="
          rounded-[26px]
          border border-[#32322F]
          bg-[#262624]
          p-6
        "
      >
        <div className="flex items-center gap-2">
          <AlertTriangle size={18} className="text-[#E8A030]" />

          <h3 className="text-[#F5F3EF] font-semibold">Risk Signals</h3>
        </div>

        <div className="mt-5 space-y-3">
          {risks.map((risk) => (
            <div
              key={risk}
              className="
                rounded-[14px]
                bg-[rgba(232,160,48,0.08)]
                border border-[rgba(232,160,48,0.15)]
                p-4
              "
            >
              <p className="text-[#E8C07D] text-[13px]">{risk}</p>
            </div>
          ))}
        </div>
      </div>

      {/* RECENT ACTIVITY */}

      <div
        className="
          rounded-[26px]
          border border-[#32322F]
          bg-[#262624]
          p-6
        "
      >
        <h3 className="text-[#F5F3EF] font-semibold">Recent Activity</h3>

        <div className="mt-5 space-y-3">
          {activity.map((item) => (
            <div key={item} className="flex items-center gap-3">
              <div className="w-[7px] h-[7px] rounded-full bg-[#6DB2F8]" />

              <span className="text-[#B7B1AA] text-[13px]">{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* QUICK ACTIONS */}

      <div className="flex gap-3">
        <button
          className="
            h-[46px]
            px-5
            rounded-[16px]

            bg-[#2D2D2A]
            border border-[#343431]

            text-[#F5F3EF]

            flex items-center gap-2
          "
        >
          Reassign Task
        </button>

        <button
          className="
            h-[46px]
            px-5
            rounded-[16px]

            bg-[rgba(232,160,48,0.10)]
            border border-[rgba(232,160,48,0.18)]

            text-[#E8C07D]

            flex items-center gap-2
          "
        >
          Review Proof
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}

export default ManagerOverviewTab;
