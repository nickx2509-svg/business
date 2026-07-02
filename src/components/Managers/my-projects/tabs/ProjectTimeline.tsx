"use client";

import React from "react";
import {
  Calendar,
  Clock3,
  Flag,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { useProjectTimeline } from "../../../../hook/manager/projects/useProjectTimeline";

type Props = {
  projectId: any;
};
function ProjectTimeline({ projectId }: Props) {
  const { summary, timeline, milestones, delays, loading } =
    useProjectTimeline(projectId);

  return (
    <div className="space-y-6">
      {/* SUMMARY */}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-[18px] border border-[#2E2E2B] bg-[#232320] p-5">
          <Calendar size={18} className="text-[#6DB2F8]" />

          <p className="mt-4 text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
            Started
          </p>

          <h3 className="mt-2 text-[16px] font-semibold text-[#F5F3EF]">
            {summary?.started
              ? new Date(summary.started).toLocaleDateString()
              : "-"}
          </h3>
        </div>

        <div className="rounded-[18px] border border-[#2E2E2B] bg-[#232320] p-5">
          <Flag size={18} className="text-[#A78BFA]" />

          <p className="mt-4 text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
            Target
          </p>

          <h3 className="mt-2 text-[16px] font-semibold text-[#F5F3EF]">
            {summary?.target
              ? new Date(summary.target).toLocaleDateString()
              : "-"}
          </h3>
        </div>

        <div className="rounded-[18px] border border-[#2E2E2B] bg-[#232320] p-5">
          <Clock3 size={18} className="text-[#E8A030]" />

          <p className="mt-4 text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
            Remaining
          </p>

          <h3 className="mt-2 text-[16px] font-semibold text-[#F5F3EF]">
            {summary?.remainingDays ?? 0} Days
          </h3>
        </div>

        <div className="rounded-[18px] border border-[#2E2E2B] bg-[#232320] p-5">
          <CheckCircle2 size={18} className="text-[#52C48A]" />

          <p className="mt-4 text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
            Completion
          </p>

          <h3 className="mt-2 text-[16px] font-semibold text-[#F5F3EF]">
            {summary?.completion ?? 0}%
          </h3>
        </div>
      </div>

      {/* ROADMAP */}

      <div className="rounded-[22px] border border-[#2A2A27] bg-[#1B1B19] p-6">
        <h3 className="text-[16px] font-semibold text-[#F5F3EF] mb-6">
          Project Roadmap
        </h3>

        <div className="space-y-5">
          {timeline.map((item: any, index: number) => (
            <div key={index} className="flex gap-4">
              <div
                className={`w-3 h-3 rounded-full mt-1 ${
                  item.status === "completed"
                    ? "bg-[#52C48A]"
                    : item.status === "active"
                      ? "bg-[#6DB2F8]"
                      : "bg-[#A78BFA]"
                }`}
              />

              <div>
                <p className="text-[14px] text-[#F5F3EF]">{item.title}</p>

                <p className="text-[12px] text-[#77726B] mt-1">
                  {item.date ? new Date(item.date).toLocaleDateString() : "-"}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MILESTONES */}

      <div className="rounded-[22px] border border-[#2A2A27] bg-[#1B1B19] p-6">
        <h3 className="text-[16px] font-semibold text-[#F5F3EF] mb-5">
          Upcoming Milestones
        </h3>

        <div className="space-y-4">
          {milestones.map((item: any) => (
            <div key={item.name} className="flex items-center justify-between">
              <span className="text-[13px] text-[#D5D1CB]">{item.name}</span>

              <span className="text-[12px] text-[#A78BFA]">{item.days}</span>
            </div>
          ))}
        </div>
      </div>

      {/* DELAYS */}

      <div className="rounded-[22px] border border-[#2A2A27] bg-[#1B1B19] p-6">
        <div className="flex items-center gap-2 mb-5">
          <AlertTriangle size={15} className="text-[#E86060]" />

          <h3 className="text-[16px] font-semibold text-[#F5F3EF]">
            Delay Tracker
          </h3>
        </div>

        <div className="space-y-4">
          {delays.map((item: any) => (
            <div
              key={item.title}
              className="
                flex
                items-center
                justify-between

                p-4

                rounded-[14px]

                border border-[#352525]

                bg-[rgba(232,96,96,0.05)]
              "
            >
              <span className="text-[13px] text-[#F5F3EF]">{item.title}</span>

              <span className="text-[12px] text-[#E87B7B]">{item.impact}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ProjectTimeline;
