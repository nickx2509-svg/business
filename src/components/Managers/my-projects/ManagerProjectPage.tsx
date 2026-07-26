"use client";
import { Plus } from "lucide-react";
import React, { useState } from "react";
import Filter from "./Filter";
import ProjectList from "./ProjectList";
import ProjectDrawer from "./ProjectDrawer";
import CreateProjectPanel from "./CreateProjectPanel";
import { useManagerProjects } from "../../../hook/manager/projects/useManagerProjects";

function ManagerProjectPage() {
  const { projects, loading, error, fetchProjects } = useManagerProjects();

  const [statusFilter, setStatusFilter] = useState("All Status");
  const [priorityFilter, setPriorityFilter] = useState("All Priority");
  const [departmentFilter, setDepartmentFilter] = useState("All Departments");
  const [sortFilter, setSortFilter] = useState("Sort By");
  const [search, setSearch] = useState("");
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  // live stat bar numbers, derived from real projects instead of hardcoded
  const totalProjects = projects.length;
  const activeCount = projects.filter(
    (p: any) => p.status?.toUpperCase() === "ACTIVE",
  ).length;
  const completedCount = projects.filter(
    (p: any) => p.status?.toUpperCase() === "COMPLETED",
  ).length;
  const atRiskCount = projects.filter(
    (p: any) => p.projectHealth?.status === "At Risk",
  ).length;
  const contributors = projects.reduce(
    (sum: number, p: any) => sum + (p.members ?? 0),
    0,
  );

  return (
    <div className="p-3">
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-[6px] h-[6px] rounded-full bg-[#6DB2F8]" />

            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#504E4A]">
              Project Structure
            </span>
          </div>

          <h1 className="font-heading text-[28px] font-semibold text-[#F5F3EF] tracking-[-0.025em] leading-tight">
            Projects Operations
          </h1>

          <p className="text-[13px] text-[#504E4A] mt-2 font-sans">
            Plan, track and deliver team initiatives while maintaining
            ownership, timelines and execution quality.
          </p>
        </div>

        <button
          onClick={() => setCreateOpen(true)}
          className="
h-[42px]
px-5

rounded-[14px]

bg-[rgba(109,178,248,0.10)]
border border-[rgba(109,178,248,0.18)]

text-[#8ABEF5]

text-[13px]
font-medium

flex items-center gap-2

hover:bg-[rgba(109,178,248,0.14)]
hover:border-[rgba(109,178,248,0.26)]

transition-all
"
        >
          <Plus size={15} />
          Create Project
        </button>
      </div>

      {/* PROJECT STATS */}
      <div
        className="
    mt-6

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
        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#6DB2F8]" />
          <span className="text-[13px] text-[#77726B]">
            Total Projects
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {totalProjects}
            </span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#52C48A]" />
          <span className="text-[13px] text-[#77726B]">
            Active
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {activeCount}
            </span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#A78BFA]" />
          <span className="text-[13px] text-[#77726B]">
            Completed
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {completedCount}
            </span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#E86060]" />
          <span className="text-[13px] text-[#77726B]">
            At Risk
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {atRiskCount}
            </span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#E8A030]" />
          <span className="text-[13px] text-[#77726B]">
            Contributors
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {contributors}
            </span>
          </span>
        </div>
      </div>

      <div className="mt-7">
        <Filter
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          priorityFilter={priorityFilter}
          setPriorityFilter={setPriorityFilter}
          departmentFilter={departmentFilter}
          setDepartmentFilter={setDepartmentFilter}
          sortFilter={sortFilter}
          setSortFilter={setSortFilter}
          search={search}
          setSearch={setSearch}
        />
      </div>

      {/* ── ERROR ── */}
      {error && (
        <div className="mt-6 rounded-[16px] border border-[#3A2320] bg-[#241A19] px-5 py-3">
          <p className="text-[13px] text-[#C97B76]">{error}</p>
        </div>
      )}

      {/* ── LOADING ── */}
      {loading ? (
        <div className="mt-10 h-[140px] rounded-[24px] border border-[#242220] bg-[#1A1A18] flex items-center justify-center">
          <p className="text-[#77726B] text-[13px]">Loading projects…</p>
        </div>
      ) : (
        <ProjectList
          projects={projects}
          search={search}
          statusFilter={statusFilter}
          priorityFilter={priorityFilter}
          departmentFilter={departmentFilter}
          sortFilter={sortFilter}
          onSelectProject={(project) => {
            setSelectedProject(project);
            setDrawerOpen(true);
          }}
        />
      )}

      <ProjectDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        project={selectedProject}
      />
      <CreateProjectPanel
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
          fetchProjects(); // refresh list after a new project is created
        }}
      />
    </div>
  );
}

export default ManagerProjectPage;
