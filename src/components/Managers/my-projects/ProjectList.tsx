"use client";

import React from "react";
import {
  FolderKanban,
  Users,
  CheckCircle2,
  AlertTriangle,
  Clock3,
} from "lucide-react";

interface Props {
  search: string;
  statusFilter: string;
  priorityFilter: string;
  departmentFilter: string;
  sortFilter: string;
  onSelectProject: string;
  projects: any;
}

function ProjectList({
  search,
  statusFilter,
  priorityFilter,
  departmentFilter,
  sortFilter,
  onSelectProject,
  projects,
}: Props) {
  let filteredProjects = [...projects];

  // SEARCH

  if (search) {
    filteredProjects = filteredProjects.filter(
      (project) =>
        project.name.toLowerCase().includes(search.toLowerCase()) ||
        project.manager.toLowerCase().includes(search.toLowerCase()) ||
        project.team.toLowerCase().includes(search.toLowerCase()),
    );
  }

  // STATUS

  if (statusFilter !== "All Status") {
    filteredProjects = filteredProjects.filter(
      (project) => project.status === statusFilter,
    );
  }

  // PRIORITY

  if (priorityFilter !== "All Priority") {
    filteredProjects = filteredProjects.filter(
      (project) => project.priority === priorityFilter,
    );
  }

  // DEPARTMENT

  if (departmentFilter !== "All Departments") {
    filteredProjects = filteredProjects.filter(
      (project) => project.department === departmentFilter,
    );
  }

  // SORT

  if (sortFilter === "Highest Progress") {
    filteredProjects.sort((a, b) => b.progress - a.progress);
  }

  if (sortFilter === "Lowest Progress") {
    filteredProjects.sort((a, b) => a.progress - b.progress);
  }

  if (sortFilter === "Most Tasks") {
    filteredProjects.sort((a, b) => b.totalTasks - a.totalTasks);
  }

  function getProgressColor(progress: number) {
    if (progress >= 80) {
      return "bg-[#52C48A]";
    }

    if (progress >= 50) {
      return "bg-[#6DB2F8]";
    }

    if (progress >= 30) {
      return "bg-[#E8A030]";
    }

    return "bg-[#E86060]";
  }

  function getPriorityStyle(priority: string) {
    switch (priority) {
      case "Critical":
        return "bg-[rgba(232,96,96,0.12)] text-[#E87B7B]";

      case "High":
        return "bg-[rgba(232,160,48,0.12)] text-[#F0B85A]";

      case "Medium":
        return "bg-[rgba(109,178,248,0.12)] text-[#8ABEF5]";

      default:
        return "bg-[rgba(82,196,138,0.12)] text-[#73D29F]";
    }
  }

  return (
    <div className="mt-6 space-y-4">
      {filteredProjects.map((project) => (
        <div
          onClick={() => onSelectProject(project)}
          key={project.id}
          className="
            rounded-[22px]

            border border-[#2A2A27]

            bg-[#1B1B19]

            hover:bg-[#20201D]
            hover:border-[#3B3B36]

            transition-all duration-200

            cursor-pointer

            px-6
            py-5
          "
        >
          {/* TOP */}

          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3">
                <FolderKanban size={16} className="text-[#6DB2F8]" />

                <div>
                  <h3 className="text-[16px] font-semibold text-[#F5F3EF]">
                    {project.title}
                  </h3>

                  {project.tags?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {project.tags.map((tag: string) => (
                        <div
                          key={tag}
                          className="
            px-2.5
            h-[22px]

            rounded-full

            flex items-center

            text-[10px]
            font-medium

            bg-[#252522]

            border border-[#343431]

            text-[#A8A39C]
          "
                        >
                          #{tag}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <p className="mt-2 text-[13px] text-[#78746D] max-w-[720px]">
                {project.description}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px] text-[#77726B]">
                <span>{project.owner}</span>

                <span>•</span>

                <span>{project.teamNames?.join(", ") || "No Teams"}</span>

                <span>•</span>

                <span>{project.department}</span>

                <span>•</span>

                <span>Created {project.createdAt}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div
                className={`
                  px-3
                  h-[30px]
                  rounded-full
                  flex items-center
                  text-[11px]
                  font-medium

                  ${getPriorityStyle(project.priority)}
                `}
              >
                {project.priority}
              </div>
            </div>
          </div>

          {/* PROGRESS */}

          <div className="mt-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] uppercase tracking-[0.08em] text-[#66625D]">
                Project Progress
              </span>

              <span className="text-[12px] font-medium text-[#D8D4CD]">
                {project.progress}%
              </span>
            </div>

            <div className="h-[7px] rounded-full bg-[#2B2B28] overflow-hidden">
              <div
                className={`h-full rounded-full ${getProgressColor(
                  project.progress,
                )}`}
                style={{
                  width: `${project.progress}%`,
                }}
              />
            </div>
          </div>

          {/* METRICS */}

          <div className="mt-6 grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <p className="text-[11px] uppercase text-[#605D57]">Members</p>

              <div className="mt-2 flex items-center gap-2">
                <Users size={14} className="text-[#6DB2F8]" />

                <span className="text-[13px] text-[#E2DED7]">
                  {project.memberCount ?? 0}
                </span>
              </div>
            </div>

            <div>
              <p className="text-[11px] uppercase text-[#605D57]">
                Total Tasks
              </p>

              <p className="mt-2 text-[13px] text-[#E2DED7]">
                {project.totalTasks}
              </p>
            </div>

            <div>
              <p className="text-[11px] uppercase text-[#605D57]">Completed</p>

              <div className="mt-2 flex items-center gap-2">
                <CheckCircle2 size={14} className="text-[#52C48A]" />

                <span className="text-[13px] text-[#E2DED7]">
                  {project.completedTasks}
                </span>
              </div>
            </div>

            <div>
              <p className="text-[11px] uppercase text-[#605D57]">
                Active Tasks
              </p>

              <p className="mt-2 text-[13px] text-[#E2DED7]">
                {project.activeTasks}
              </p>
            </div>

            <div>
              <p className="text-[11px] uppercase text-[#605D57]">Blocked</p>

              <div className="mt-2 flex items-center gap-2">
                <AlertTriangle size={14} className="text-[#E86060]" />

                <span className="text-[13px] text-[#E2DED7]">
                  {project.blockedTasks}
                </span>
              </div>
            </div>
          </div>

          {/* FOOTER */}

          <div className="mt-6 pt-5 border-t border-[#2A2A27] flex items-center justify-between">
            <div className="flex flex-wrap items-center gap-5 text-[12px] text-[#7A756E]">
              <span>Budget {project.budget}</span>

              <span>Due {project.dueDate}</span>
            </div>

            <div className="flex items-center gap-2 text-[12px] text-[#77726B]">
              <Clock3 size={13} />

              <span>{project.lastUpdate}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ProjectList;
