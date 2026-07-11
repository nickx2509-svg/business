"use client";
import { Users } from "lucide-react";
import React, { useState } from "react";
import EmployeeProjectFilter from "./EmployeeProjectFilter";
import EmployeeProjectList from "./EmployeeProjectList";
import { projects } from "./project.data";
import { useProjects } from "../../../hook/employee/project/useProjects";

function EmployeeProject() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("All sort");
  const [status, setStatus] = useState("All status");
  const [myWork, setMywork] = useState("My work");
  const [priority, setPriority] = useState("All priority");
  const { projects, loading, error, refetch } = useProjects();
  return (
    <div className="p-3">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        {/* LEFT */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-[6px] h-[6px] rounded-full bg-[#6DB2F8]" />

            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#504E4A]">
              Project Workspace
            </span>
          </div>

          <h1 className="font-heading text-[28px] font-semibold text-[#F5F3EF] tracking-[-0.025em] leading-tight">
            My Projects
          </h1>

          <p className="text-[13px] text-[#6B6660] mt-2 font-sans max-w-[760px] leading-6">
            View the projects you're assigned to, track your progress, and
            quickly access your work.
          </p>
        </div>

        {/* RIGHT */}
        <button
          className="
      h-[44px]
      px-5

      rounded-[14px]

      border border-[rgba(109,178,248,0.18)]
      bg-[rgba(109,178,248,0.10)]

      text-[#8ABEF5]

      text-[13px]
      font-medium

      flex items-center gap-2

      hover:bg-[rgba(109,178,248,0.15)]
      hover:border-[rgba(109,178,248,0.26)]

      transition-all duration-200
    "
        >
          <Users size={15} />
          Project Directory
        </button>
      </div>

      {/* Stat card */}
      <div
        className="
    mt-8
    rounded-[18px]
    border border-[#2E2E2B]
    bg-[#232320]
    px-5
    py-4

    flex
    items-center
    gap-8
    flex-wrap
  "
      >
        {/* MY TEAMS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#8ABEF5]" />

          <span className="text-[13px] text-[#77726B]">
            My Projects
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {projects.length}
            </span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* PROJECTS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#73D29F]" />

          <span className="text-[13px] text-[#77726B]">
            Team members
            <span className="ml-2 text-[#F5F3EF] font-semibold">5</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* TEAM MEMBERS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#B996FF]" />

          <span className="text-[13px] text-[#77726B]">
            Active Members
            <span className="ml-2 text-[#F5F3EF] font-semibold">27</span>
          </span>
        </div>

        {/* MY TASKS */}

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* MANAGERS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#B9B2AA]" />

          <span className="text-[13px] text-[#77726B]">
            My pending work
            <span className="ml-2 text-[#F5F3EF] font-semibold">2</span>
          </span>
        </div>
      </div>
      <div className="mt-8">
        <EmployeeProjectFilter
          search={search}
          setSearch={setSearch}
          sort={sort}
          setSort={setSort}
          status={status}
          setStatus={setStatus}
          myWork={myWork}
          setMywork={setMywork}
          priority={priority}
          setPriority={setPriority}
        />
      </div>

      {/* ── FIX: render one card PER project, not the whole array as one project ── */}
      <div className="mt-8 flex flex-col gap-4">
        {projects.map((project) => (
          <EmployeeProjectList key={project.id} project={project} />
        ))}
      </div>
    </div>
  );
}

export default EmployeeProject;
