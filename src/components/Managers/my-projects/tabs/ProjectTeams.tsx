"use client";

import React from "react";
import {
  Users,
  User,
  Briefcase,
  AlertTriangle,
  Activity,
  ShieldCheck,
  Clock3,
  ArrowRight,
} from "lucide-react";
import { useProjectWorkforce } from "../../../../hook/manager/projects/useProjectWorkforce";
type Props = {
  project: any;
};
function ProjectTeams({ project }: Props) {
  function getProgressColor(progress: number) {
    if (progress >= 85) return "#52C48A";
    if (progress >= 60) return "#E8A030";
    return "#E86060";
  }

  const { summary, teams, contributors, capacity, insights, loading } =
    useProjectWorkforce(project.id);

  return (
    <div className="space-y-6">
      {/* WORKFORCE SUMMARY */}

      <div
        className="
          rounded-[20px]
          border border-[#2E2E2B]
          bg-[#1F1F1D]
          p-6
        "
      >
        <div className="flex items-center gap-2 mb-5">
          <Briefcase size={16} className="text-[#6DB2F8]" />

          <h3 className="text-[15px] font-semibold text-[#F5F3EF]">
            Project Workforce Summary
          </h3>
        </div>

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-[16px] border border-[#2E2E2B] bg-[#232320] p-4">
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#6A655F]">
              Teams
            </p>

            <h4 className="mt-2 text-[22px] font-semibold text-[#F5F3EF]">
              {summary?.teams}
            </h4>
          </div>

          <div className="rounded-[16px] border border-[#2E2E2B] bg-[#232320] p-4">
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#6A655F]">
              Contributors
            </p>

            <h4 className="mt-2 text-[22px] font-semibold text-[#F5F3EF]">
              {summary?.contributors}
            </h4>
          </div>

          <div className="rounded-[16px] border border-[#2E2E2B] bg-[#232320] p-4">
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#6A655F]">
              Team Leads
            </p>

            <h4 className="mt-2 text-[22px] font-semibold text-[#F5F3EF]">
              {summary?.teamLeads}
            </h4>
          </div>

          <div className="rounded-[16px] border border-[#2E2E2B] bg-[#232320] p-4">
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#6A655F]">
              Workforce Health
            </p>

            <h4 className="mt-2 text-[22px] font-semibold text-[#73D29F]">
              {summary?.workforceHealth}
            </h4>
          </div>
        </div>
      </div>

      {/* CONNECTED TEAMS */}

      <div
        className="
          rounded-[20px]
          border border-[#2E2E2B]
          bg-[#1F1F1D]
          p-6
        "
      >
        <div className="flex items-center gap-2 mb-5">
          <Users size={16} className="text-[#73D29F]" />

          <h3 className="text-[15px] font-semibold text-[#F5F3EF]">
            Connected Teams
          </h3>
        </div>

        <div className="space-y-4">
          {teams.map((team) => (
            <div
              key={team.id}
              className="
                rounded-[18px]
                border border-[#2E2E2B]
                bg-[#232320]
                p-5

                hover:bg-[#262623]
                hover:border-[#3A3A35]

                transition-all
              "
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-[15px] font-semibold text-[#F5F3EF]">
                    {team.name}
                  </h4>

                  <p className="mt-1 text-[13px] text-[#817B74]">
                    Team Lead • {team.lead}
                  </p>
                </div>

                <span className="text-[12px] text-[#8F8982]">
                  {team.lastActivity
                    ? new Date(team.lastActivity).toLocaleDateString()
                    : "No activity"}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-4 mt-5">
                <div>
                  <p className="text-[11px] text-[#69645D] uppercase">
                    Members
                  </p>

                  <p className="mt-1 text-[#F5F3EF] font-medium">
                    {team.members}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] text-[#69645D] uppercase">
                    Active Tasks
                  </p>

                  <p className="mt-1 text-[#F5F3EF] font-medium">
                    {team.activeTasks}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] text-[#69645D] uppercase">Status</p>

                  <p className="mt-1 text-[#F5F3EF] font-medium">
                    {team.status}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] text-[#69645D] uppercase">
                    Progress
                  </p>

                  <p className="mt-1 text-[#F5F3EF] font-medium">
                    {team.progress}%
                  </p>
                </div>
              </div>

              <div className="mt-4 h-[6px] rounded-full bg-[#2D2D29] overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${team.progress}%`,
                    background: getProgressColor(team.progress),
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* DIRECT CONTRIBUTORS */}

      <div
        className="
          rounded-[20px]
          border border-[#2E2E2B]
          bg-[#1F1F1D]
          p-6
        "
      >
        <div className="flex items-center gap-2 mb-5">
          <User size={16} className="text-[#A78BFA]" />

          <h3 className="text-[15px] font-semibold text-[#F5F3EF]">
            Direct Contributors
          </h3>
        </div>

        <div className="space-y-3">
          {contributors.map((person: any) => (
            <div
              key={person.name}
              className="
                h-[56px]

                rounded-[14px]

                border border-[#2E2E2B]

                bg-[#232320]

                px-4

                flex items-center justify-between
              "
            >
              <div>
                <p className="text-[13px] font-medium text-[#F5F3EF]">
                  {person.name}
                </p>
              </div>

              <ArrowRight size={14} className="text-[#66615B]" />
            </div>
          ))}
        </div>
      </div>

      {/* CAPACITY */}

      <div
        className="
          rounded-[20px]
          border border-[#2E2E2B]
          bg-[#1F1F1D]
          p-6
        "
      >
        <div className="flex items-center gap-2 mb-5">
          <Activity size={16} className="text-[#6DB2F8]" />

          <h3 className="text-[15px] font-semibold text-[#F5F3EF]">
            Capacity Overview
          </h3>
        </div>

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-[16px] bg-[#232320] border border-[#2E2E2B] p-4">
            <p className="text-[#77726B] text-[12px]">Assigned</p>
            <h4 className="text-[22px] text-[#F5F3EF] font-semibold mt-1">
              {capacity?.assigned}
            </h4>
          </div>

          <div className="rounded-[16px] bg-[#232320] border border-[#2E2E2B] p-4">
            <p className="text-[#77726B] text-[12px]">Active</p>
            <h4 className="text-[22px] text-[#73D29F] font-semibold mt-1">
              {capacity?.active}
            </h4>
          </div>

          <div className="rounded-[16px] bg-[#232320] border border-[#2E2E2B] p-4">
            <p className="text-[#77726B] text-[12px]">Overloaded</p>
            <h4 className="text-[22px] text-[#E87B7B] font-semibold mt-1">
              {capacity?.overloaded}
            </h4>
          </div>

          <div className="rounded-[16px] bg-[#232320] border border-[#2E2E2B] p-4">
            <p className="text-[#77726B] text-[12px]">Available</p>
            <h4 className="text-[22px] text-[#8ABEF5] font-semibold mt-1">
              {capacity?.available}
            </h4>
          </div>
        </div>
      </div>

      {/* INSIGHTS */}

      <div
        className="
          rounded-[20px]
          border border-[#2E2E2B]
          bg-[#1F1F1D]
          p-6
        "
      >
        <div className="flex items-center gap-2 mb-5">
          <AlertTriangle size={16} className="text-[#E8A030]" />

          <h3 className="text-[15px] font-semibold text-[#F5F3EF]">
            Management Insights
          </h3>
        </div>

        <div className="space-y-3">
          {insights.map((item: string) => (
            <div
              key={item}
              className="
                flex items-center gap-3

                rounded-[14px]

                border border-[#2E2E2B]

                bg-[#232320]

                px-4
                py-3
              "
            >
              <ShieldCheck size={14} className="text-[#E8A030]" />

              <span className="text-[13px] text-[#D5D1CB]">{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ProjectTeams;
