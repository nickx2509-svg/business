"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";

import ProjectRow from "./ProjectRow";
import ProjectFilters from "./ProjectFilters";

import ProjectPanel from "./ProjectPanel";
import CreateProjectPanel from "./CreateProjectPanel";
import { useProjects } from "../../../hook/projects/useProjects";
import { Plus } from "lucide-react";
import { PROJECT_DEFAULTS, projectDummyData } from "./filter-project.data";
import EditModal from "../../common/EditModal";
import EditProjectForm from "./EditProjectForm";
import { useEditProject } from "../../../hook/admin/project/useEditProject";
import { projects } from "./project-data";
export default function AdminProjectPage() {
  const [openCreate, setOpenCreate] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  const [openProjectPanel, setOpenProjectPanel] = useState(false);

  const [status, setStatus] = useState(PROJECT_DEFAULTS.status);

  const [department, setDepartment] = useState(PROJECT_DEFAULTS.department);

  const [team, setTeam] = useState(PROJECT_DEFAULTS.team);

  const [manager, setManager] = useState(PROJECT_DEFAULTS.manager);

  const [priority, setPriority] = useState(PROJECT_DEFAULTS.priority);

  const [sort, setSort] = useState(PROJECT_DEFAULTS.sort);

  const [search, setSearch] = useState("");
  const {
    getProject,
    updateProject,
    isSaving,
    error: saveError,
  } = useEditProject();
  const [editingProject, setEditingProject] = useState<any>(null);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [ownerOptions, setOwnerOptions] = useState<
    { id: string; label: string }[]
  >([]);
  const [departmentOptions, setDepartmentOptions] = useState<
    { id: string; label: string }[]
  >([]);
  // FILTERED PROJECTS

  const filteredProjects = useMemo(() => {
    let result = [...projects];

    // Search
    if (search.trim()) {
      const value = search.toLowerCase();

      result = result.filter(
        (project) =>
          project.title.toLowerCase().includes(value) ||
          project.description.toLowerCase().includes(value),
      );
    }

    // TODO:
    // Status filter
    // Department filter
    // Team filter
    // Manager filter
    // Priority filter
    // Sort

    return result;
  }, [projects, search, status, department, team, manager, priority, sort]);

  async function handleEditProject(
    project: any,
    e: React.MouseEvent<HTMLButtonElement>,
  ) {
    setAnchorEl(e.currentTarget);
    try {
      const data = await getProject(project._id ?? project.id);
      // data.project already matches the exact shape EditProjectForm expects
      setEditingProject({ id: data.project._id, ...data.project });
      setOwnerOptions(data.ownerOptions ?? []);
      setDepartmentOptions(data.departmentOptions ?? []);
    } catch {
      setAnchorEl(null);
    }
  }
  function closeEditProject() {
    setEditingProject(null);
    setAnchorEl(null);
  }

  async function handleSaveProject(updated: {
    title: string;
    description: string;
    ownerId: string;
    departmentId: string;
    priority: string;
    status: string;
    budget: number;
    startDate: string | null;
    endDate: string | null;
  }) {
    if (!editingProject) return;
    try {
      await updateProject(editingProject.id, updated);
      closeEditProject();
      // if useProjects() exposes a refetch, call it here to refresh the list
    } catch {
      // saveError already set by the hook, shown inside the still-open modal
    }
  }
  return (
    <div className="p-6">
      {/* HEADER */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-[6px] h-[6px] rounded-full bg-[#6DB2F8]" />

            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#504E4A]">
              WORKFORCE MANAGEMENT
            </span>
          </div>

          <h1 className="font-heading text-[28px] font-semibold text-[#F5F3EF] tracking-[-0.025em] leading-tight">
            Project Workforce
          </h1>

          <p className="text-[13px] text-[#504E4A] mt-2 font-sans">
            Plan, track and manage projects across teams, departments and
            managers. Monitor execution, progress and delivery from one
            workspace.
          </p>
        </div>

        <button
          onClick={() => setOpenCreate(true)}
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
          New Project
        </button>
      </div>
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
        {/* DEPARTMENTS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#C8A977]" />

          <span className="text-[13px] text-[#77726B]">
            Total Projects
            <span className="ml-2 text-[#F5F3EF] font-semibold">9</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* EMPLOYEES */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#73D29F]" />

          <span className="text-[13px] text-[#77726B]">
            Total Completed
            <span className="ml-2 text-[#F5F3EF] font-semibold">3</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* TEAMS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#8ABEF5]" />

          <span className="text-[13px] text-[#77726B]">
            On Hold
            <span className="ml-2 text-[#F5F3EF] font-semibold">4</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* MANAGERS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#B996FF]" />

          <span className="text-[13px] text-[#77726B]">
            Overdue
            <span className="ml-2 text-[#F5F3EF] font-semibold">2</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* ARCHIVED */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#F0B85A]" />

          <span className="text-[13px] text-[#77726B]">
            Team Members
            <span className="ml-2 text-[#F5F3EF] font-semibold">34</span>
          </span>
        </div>
      </div>
      {/* FILTERS */}
      <div className="mt-7">
        <ProjectFilters
          search={search}
          setSearch={setSearch}
          status={status}
          setStatus={setStatus}
          department={department}
          setDepartment={setDepartment}
          team={team}
          setTeam={setTeam}
          manager={manager}
          setManager={setManager}
          priority={priority}
          setPriority={setPriority}
          sort={sort}
          setSort={setSort}
        />
      </div>
      {/* ROWS */}
      <div className="mt-8 flex flex-col gap-4">
        {filteredProjects.map((project) => (
          <ProjectRow
            key={project.id}
            project={project}
            onClick={() => {
              setSelectedProject(project);
              setOpenProjectPanel(true);
            }}
            onEdit={handleEditProject}
          />
        ))}
      </div>{" "}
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
      {editingProject && (
        <EditModal
          isOpen={!!editingProject}
          onClose={closeEditProject}
          anchorEl={anchorEl}
          title={`Edit ${editingProject.title}`}
          formId="edit-project-form"
          isSaving={isSaving}
          errorMessage={saveError}
        >
          <EditProjectForm
            formId="edit-project-form"
            project={editingProject}
            ownerOptions={ownerOptions}
            departmentOptions={departmentOptions}
            onSubmit={handleSaveProject}
          />
        </EditModal>
      )}
    </div>
  );
}
