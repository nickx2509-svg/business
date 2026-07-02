"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";

import ProjectRow from "./ProjectRow";
import ProjectFilters from "./ProjectFilters";

import ProjectPanel from "./ProjectPanel";
import CreateProjectPanel from "./CreateProjectPanel";
import { useProjects } from "../../../hook/projects/useProjects";

export default function AdminProjectPage() {
  const { projects, error, loading } = useProjects();
  const [openCreate, setOpenCreate] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  const [openProjectPanel, setOpenProjectPanel] = useState(false);

  const [filter, setFilter] = useState("All");

  const [search, setSearch] = useState("");

  // FILTERED PROJECTS

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const value = search.toLowerCase();

      const matchesSearch =
        project.title.toLowerCase().includes(value) ||
        project.description.toLowerCase().includes(value);

      const matchesFilter =
        filter === "All" ||
        (filter === "Active" && project.status === "ACTIVE") ||
        (filter === "Healthy" && project.health === "HEALTHY") ||
        (filter === "Critical" && project.health === "CRITICAL") ||
        (filter === "Paused" && project.status === "PAUSED") ||
        (filter === "Completed" && project.status === "COMPLETED");

      return matchesSearch && matchesFilter;
    });
  }, [projects, filter, search]);

  return (
    <div className="p-6">
      {/* HEADER */}

      <div className="flex items-start justify-between">
        {/* LEFT */}

        <div>
          <h1
            className="
          text-[32px]
          font-semibold
          text-[#F5F3EF]
        "
          >
            Strategic Projects
          </h1>

          <p
            className="
          text-[#7D7871]
          text-[14px]
          mt-2
        "
          >
            Manage company-wide initiatives and execution operations.
          </p>
        </div>

        {/* BUTTON */}

        <motion.button
          layoutId="create-project-workspace"
          onClick={() => setOpenCreate(true)}
          whileTap={{ scale: 0.98 }}
          className="
    h-[48px]
    px-5

    rounded-[18px]

    bg-[rgba(124,141,255,0.12)]

    border border-[rgba(124,141,255,0.24)]

    text-[#AEB8FF]
    text-[14px]
    font-semibold

    hover:bg-[rgba(124,141,255,0.18)]

    transition-all
  "
        >
          + Create Project
        </motion.button>
      </div>
      {/* FILTERS */}
      <ProjectFilters
        filter={filter}
        setFilter={setFilter}
        search={search}
        setSearch={setSearch}
      />
      {/* ROWS */}
      <div className="mt-8 flex flex-col gap-4">
        {filteredProjects.map((project) => (
          <ProjectRow
            key={project._id}
            project={project}
            onClick={() => {
              setSelectedProject(project);

              setOpenProjectPanel(true);
            }}
          />
        ))}
      </div>
      <ProjectPanel
        open={openProjectPanel}
        onClose={() => setOpenProjectPanel(false)}
        project={selectedProject}
      />
      <CreateProjectPanel
        open={openCreate}
        onClose={() => setOpenCreate(false)}
      />
      {/* EMPTY */}
      {filteredProjects.length === 0 && (
        <div
          className="
        h-[180px]

        rounded-[28px]

        border border-[#343431]

        bg-[#1F1F1D]

        mt-8

        flex items-center justify-center
      "
        >
          <p className="text-[#7D7871] text-[14px]">No projects found</p>
        </div>
      )}
    </div>
  );
}
