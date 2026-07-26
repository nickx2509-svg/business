"use client";

import { useMemo, useState } from "react";

import ProjectRow from "./ProjectRow";
import ProjectFilters from "./ProjectFilters";

import ProjectPanel from "./ProjectPanel";
import CreateProjectPanel from "./CreateProjectPanel";
import { useProjects } from "../../../hook/projects/useProjects";
import { Plus } from "lucide-react";
import { PROJECT_DEFAULTS } from "./filter-project.data";
import EditModal from "../../common/EditModal";
import EditProjectForm from "./EditProjectForm";
import { useEditProject } from "../../../hook/admin/project/useEditProject";
type SelectOption = {
  id: string;
  label: string;
};
export default function AdminProjectPage() {
  const [openCreate, setOpenCreate] = useState(false);
  const [selectedProject, setSelectedProject] = useState<any>(null);

  const [openProjectPanel, setOpenProjectPanel] = useState(false);

  const [status, setStatus] = useState(PROJECT_DEFAULTS.status);
  const [department, setDepartment] = useState(PROJECT_DEFAULTS.department);
  const [team, setTeam] = useState(PROJECT_DEFAULTS.team);
  const [manager, setManager] = useState(PROJECT_DEFAULTS.manager);
  const [priority, setPriority] = useState(PROJECT_DEFAULTS.priority);
  const [sort, setSort] = useState(PROJECT_DEFAULTS.sort);
  const { projects } = useProjects();

  const [search, setSearch] = useState("");

  const {
    getProject,
    updateProject,
    isSaving,
    error: saveError,
  } = useEditProject();
  const [editingProject, setEditingProject] = useState<any>(null);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const [ownerOptions, setOwnerOptions] = useState<SelectOption[]>([]);
  const [departmentOptions, setDepartmentOptions] = useState<SelectOption[]>(
    [],
  );

  // FILTERED PROJECTS — all filters actually implemented now, against
  // fields the API route returns: status, priority, department,
  // connectedTeams[], manager.name
  const filteredProjects = useMemo(() => {
    let result = [...(projects ?? [])];

    // Search
    if (search.trim()) {
      const value = search.toLowerCase();

      result = result.filter(
        (project: any) =>
          project.name?.toLowerCase().includes(value) ||
          project.description?.toLowerCase().includes(value),
      );
    }

    // Status filter
    if (status !== PROJECT_DEFAULTS.status) {
      result = result.filter(
        (project: any) =>
          project.status?.toUpperCase() === status.toUpperCase(),
      );
    }

    // Department filter
    if (department !== PROJECT_DEFAULTS.department) {
      result = result.filter(
        (project: any) => project.department === department,
      );
    }

    // Team filter
    if (team !== PROJECT_DEFAULTS.team) {
      result = result.filter((project: any) =>
        (project.connectedTeams ?? []).includes(team),
      );
    }

    // Manager filter
    if (manager !== PROJECT_DEFAULTS.manager) {
      result = result.filter(
        (project: any) => project.manager?.name === manager,
      );
    }

    // Priority filter
    if (priority !== PROJECT_DEFAULTS.priority) {
      result = result.filter(
        (project: any) =>
          project.priority?.toUpperCase() === priority.toUpperCase(),
      );
    }

    // Sort
    switch (sort) {
      case "Highest Progress":
        result.sort((a: any, b: any) => b.progress - a.progress);
        break;
      case "Lowest Progress":
        result.sort((a: any, b: any) => a.progress - b.progress);
        break;
      case "Most Tasks":
        result.sort((a: any, b: any) => b.totalTasks - a.totalTasks);
        break;
      case "Newest":
        // API already returns createdAt desc by default; re-sort defensively
        // using the string date is unreliable, so this is a no-op unless
        // you switch the API to return raw ISO dates for sorting.
        break;
      case "Oldest":
        result = [...result].reverse();
        break;
      // "Due Soon" needs a real ISO date on the project to sort correctly;
      // the API currently returns a formatted display string for
      // estimatedCompletion. Add a raw `dueDateRaw` ISO field to the API
      // response if you want this sort to work precisely.
    }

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

  // live stat bar, derived from real projects
  const totalProjects = projects?.length ?? 0;
  const completedCount =
    projects?.filter((p: any) => p.status?.toUpperCase() === "COMPLETED")
      .length ?? 0;
  const onHoldCount =
    projects?.filter((p: any) => p.status?.toUpperCase() === "ON_HOLD")
      .length ?? 0;
  const overdueCount =
    projects?.filter((p: any) => p.projectHealth?.status === "At Risk")
      .length ?? 0;
  const teamMembers =
    projects?.reduce((sum: number, p: any) => sum + (p.members ?? 0), 0) ?? 0;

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
        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#C8A977]" />

          <span className="text-[13px] text-[#77726B]">
            Total Projects
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {totalProjects}
            </span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#73D29F]" />

          <span className="text-[13px] text-[#77726B]">
            Total Completed
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {completedCount}
            </span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#8ABEF5]" />

          <span className="text-[13px] text-[#77726B]">
            On Hold
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {onHoldCount}
            </span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#B996FF]" />

          <span className="text-[13px] text-[#77726B]">
            At Risk
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {overdueCount}
            </span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#F0B85A]" />

          <span className="text-[13px] text-[#77726B]">
            Team Members
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {teamMembers}
            </span>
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

      {/* LOADING */}

      {/* ROWS */}
      <div className="mt-8 flex flex-col gap-4">
        {filteredProjects.map((project: any) => (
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
      </div>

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

      <ProjectPanel
        open={openProjectPanel}
        onClose={() => setOpenProjectPanel(false)}
        project={selectedProject}
      />
      <CreateProjectPanel
        open={openCreate}
        onClose={() => setOpenCreate(false)}
      />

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
