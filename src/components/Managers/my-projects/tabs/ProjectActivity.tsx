"use client";

import React from "react";
import {
  Activity,
  Clock3,
  AlertTriangle,
  CheckCircle2,
  Flag,
  Users,
  Sparkles,
  FileText,
} from "lucide-react";
import { useProjectActivity } from "../../../../hook/manager/projects/useProjectActivity";
type Props = {
  projectId: any;
};
function ProjectActivity({ projectId }: Props) {
  const {
    highlights,
    loading,
    milestones,
    recentActivity,
    riskEvents,
    summary,
    refetch,
    teamActivity,
  } = useProjectActivity(projectId);

  return (
    <div className="space-y-6">
      {/* SUMMARY */}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-[18px] border border-[#2E2E2B] bg-[#232320] p-5">
          <Activity size={18} className="text-[#6DB2F8]" />

          <p className="mt-4 text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
            Activities
          </p>

          <h3 className="mt-1 text-[22px] font-semibold text-[#F5F3EF]">
            {summary?.activities ?? 0}
          </h3>
        </div>

        <div className="rounded-[18px] border border-[#2E2E2B] bg-[#232320] p-5">
          <CheckCircle2 size={18} className="text-[#52C48A]" />

          <p className="mt-4 text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
            Milestones
          </p>

          <h3 className="mt-1 text-[22px] font-semibold text-[#F5F3EF]">
            {summary?.milestones ?? 0}
          </h3>
        </div>

        <div className="rounded-[18px] border border-[#2E2E2B] bg-[#232320] p-5">
          <AlertTriangle size={18} className="text-[#E86060]" />

          <p className="mt-4 text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
            Risks
          </p>

          <h3 className="mt-1 text-[22px] font-semibold text-[#F5F3EF]">
            {summary?.risks ?? 0}
          </h3>
        </div>

        <div className="rounded-[18px] border border-[#2E2E2B] bg-[#232320] p-5">
          <Users size={18} className="text-[#A78BFA]" />

          <p className="mt-4 text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
            Contributors
          </p>

          <h3 className="mt-1 text-[22px] font-semibold text-[#F5F3EF]">
            {summary?.contributors ?? 0}
          </h3>
        </div>
      </div>

      {/* RECENT ACTIVITY */}

      <div className="rounded-[22px] border border-[#2E2E2B] bg-[#232320]">
        <div className="px-6 py-5 border-b border-[#2E2E2B]">
          <h3 className="text-[16px] font-semibold text-[#F5F3EF]">
            Recent Activity Feed
          </h3>

          <p className="text-[13px] text-[#77726B] mt-1">
            Latest actions performed across the project.
          </p>
        </div>

        <div className="p-5 space-y-4">
          {recentActivity.map((item: any) => (
            <div
              key={item.id}
              className="
                flex
                items-start
                justify-between

                p-4

                rounded-[14px]

                border border-[#2B2B28]

                bg-[#1D1D1B]
              "
            >
              <div className="flex items-start gap-3">
                <div
                  className="
                    w-9
                    h-9

                    rounded-full

                    bg-[#2D2D2A]

                    flex
                    items-center
                    justify-center
                  "
                >
                  <Activity size={14} className="text-[#6DB2F8]" />
                </div>

                <div>
                  <p className="text-[13px] text-[#F5F3EF]">
                    <span className="font-medium">{item.userId?.name}</span>
                    <span className="text-[#A29B92]">{item.message}</span>
                  </p>

                  <p className="mt-1 text-[12px] text-[#6F6A63]">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MILESTONES */}

      <div className="rounded-[22px] border border-[#2E2E2B] bg-[#232320] p-6">
        <div className="flex items-center gap-2 mb-5">
          <Flag size={16} className="text-[#E8A030]" />

          <h3 className="text-[16px] font-semibold text-[#F5F3EF]">
            Project Milestones
          </h3>
        </div>

        <div className="space-y-4">
          {milestones.map((item: any) => (
            <div key={item.title} className="flex items-center justify-between">
              <span className="text-[13px] text-[#D8D4CD]">{item.title}</span>

              <div
                className={`
                  px-3
                  h-[30px]

                  rounded-full

                  flex items-center

                  text-[11px]
                  font-medium

                  ${
                    item.status === "Completed"
                      ? "bg-[rgba(82,196,138,0.12)] text-[#73D29F]"
                      : item.status === "In Progress"
                        ? "bg-[rgba(109,178,248,0.12)] text-[#8ABEF5]"
                        : "bg-[rgba(232,160,48,0.12)] text-[#F0B85A]"
                  }
                `}
              >
                {item.status}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RISKS + TEAM ACTIVITY */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-[22px] border border-[#2E2E2B] bg-[#232320] p-6">
          <div className="flex items-center gap-2 mb-5">
            <AlertTriangle size={16} className="text-[#E86060]" />

            <h3 className="text-[16px] font-semibold text-[#F5F3EF]">
              Risk Events
            </h3>
          </div>

          <div className="space-y-4">
            {riskEvents.map((risk: any) => (
              <div
                key={risk.title}
                className="
                  p-4

                  rounded-[14px]

                  border border-[#352525]

                  bg-[rgba(232,96,96,0.05)]
                "
              >
                <p className="text-[13px] text-[#F5F3EF]">{risk.title}</p>

                <p className="mt-1 text-[12px] text-[#E87B7B]">
                  {new Date(risk.time).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[22px] border border-[#2E2E2B] bg-[#232320] p-6">
          <div className="flex items-center gap-2 mb-5">
            <Users size={16} className="text-[#6DB2F8]" />

            <h3 className="text-[16px] font-semibold text-[#F5F3EF]">
              Team Activity
            </h3>
          </div>

          <div className="space-y-4">
            {teamActivity.map((team: any) => (
              <div
                key={team.team}
                className="flex items-center justify-between"
              >
                <span className="text-[13px] text-[#D8D4CD]">{team.team}</span>

                <span className="text-[13px] font-medium text-[#6DB2F8]">
                  {team.actions} Actions
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MANAGER HIGHLIGHTS */}

      <div className="rounded-[22px] border border-[#2E2E2B] bg-[#232320] p-6">
        <div className="flex items-center gap-2 mb-5">
          <Sparkles size={16} className="text-[#A78BFA]" />

          <h3 className="text-[16px] font-semibold text-[#F5F3EF]">
            Manager Highlights
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="rounded-[14px] bg-[#1D1D1B] border border-[#2B2B28] p-4">
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
              Most Active User
            </p>

            <p className="mt-2 text-[14px] text-[#F5F3EF]">
              {highlights?.mostActiveUser ?? "no most active user found"}
            </p>
          </div>

          <div className="rounded-[14px] bg-[#1D1D1B] border border-[#2B2B28] p-4">
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
              Top Team
            </p>

            <p className="mt-2 text-[14px] text-[#F5F3EF]">
              {highlights?.topTeam ?? "no top team found"}
            </p>
          </div>

          <div className="rounded-[14px] bg-[#1D1D1B] border border-[#2B2B28] p-4">
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
              Latest Upload
            </p>

            <p className="mt-2 text-[14px] text-[#F5F3EF]">
              {highlights?.latestUpload ?? "no last upload found"}
            </p>
          </div>

          <div className="rounded-[14px] bg-[#1D1D1B] border border-[#2B2B28] p-4">
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
              Last Update
            </p>

            <p className="mt-2 text-[14px] text-[#F5F3EF]">
              {highlights?.lastUpdate
                ? new Date(highlights.lastUpdate).toLocaleString()
                : "-"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProjectActivity;
