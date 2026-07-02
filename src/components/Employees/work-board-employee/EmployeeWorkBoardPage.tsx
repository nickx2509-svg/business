"use client";

import { useMemo, useState } from "react";

import { Activity } from "lucide-react";

import Filter from "./Filter";

import TaskGroupEmployee from "./TaskGroupEmployee";

import TaskDrawerEmployee from "./TaskDrawerEmployee";

import { useEmployeeTasks } from "../../../hook/employee/workboard/useEmployeeTasks";

type Task = {
  _id: string;

  title: string;

  description?: string;

  status: string;

  priority: string;

  deadline?: string;

  expectedMinutes?: number;

  actualMinutes?: number;

  aiRiskFlag?: boolean;

  unit?: string;

  projectId?: {
    _id: string;

    title: string;
  } | null;
};

function EmployeeWorkBoardPage() {
  // DRAWER
  const [openDrawer, setOpenDrawer] = useState(false);

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // FILTERS
  const [statusFilter, setStatusFilter] = useState("All Status");

  const [priorityFilter, setPriorityFilter] = useState("All Priority");

  const [unitFilter, setUnitFilter] = useState("All Units");

  const [timeFilter, setTimeFilter] = useState("All Time");

  const [search, setSearch] = useState("");

  // API HOOK
  const { tasks, loading, error, role } = useEmployeeTasks(
    statusFilter === "All Status" ? "" : statusFilter,
    priorityFilter === "All Priority" ? "" : priorityFilter,
    search,
  );

  // FILTER UNIT FRONTEND
  const filteredTasks = useMemo(() => {
    return tasks.filter((task: Task) => {
      if (unitFilter === "All Units") return true;

      return task.unit === unitFilter;
    });
  }, [tasks, unitFilter]);

  // OPEN TASK
  function handleOpenTask(taskId: string) {
    const foundTask = filteredTasks.find((task: Task) => task._id === taskId);

    if (!foundTask) return;

    setSelectedTask(foundTask);

    setOpenDrawer(true);
  }

  // GROUP TASKS
  const groupedTasks = {
    IN_FOCUS: filteredTasks.filter((task: Task) => task.status === "IN_FOCUS"),

    QUEUED: filteredTasks.filter((task: Task) => task.status === "QUEUED"),

    COMMITTED: filteredTasks.filter(
      (task: Task) => task.status === "COMMITTED",
    ),

    PROOF_SUBMITTED: filteredTasks.filter(
      (task: Task) => task.status === "PROOF_SUBMITTED",
    ),

    VERIFIED: filteredTasks.filter((task: Task) => task.status === "VERIFIED"),
  };

  return (
    <div className="p-3">
      {/* HEADER */}

      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-[6px] h-[6px] rounded-full bg-[#52C48A] animate-pulse" />

            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#504E4A]">
              Live Operations
            </span>
          </div>

          <h1
            className="
          font-heading
          text-[28px]
          font-semibold
          text-[#F5F3EF]
          tracking-[-0.025em]
          leading-tight
        "
          >
            Everything In Motion
          </h1>
        </div>

        {/* LIVE BADGE */}

        <div
          className="
        flex items-center gap-2
        mt-1
        px-3 py-1.5
        rounded-lg
        bg-[#52C48A]/10
        border border-[#52C48A]/20
      "
        >
          <Activity size={13} className="text-[#52C48A]" />

          <span className="text-[12px] font-medium text-[#52C48A]">Live</span>
        </div>
      </div>

      {/* FILTER */}

      <Filter
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        priorityFilter={priorityFilter}
        setPriorityFilter={setPriorityFilter}
        unitFilter={unitFilter}
        setUnitFilter={setUnitFilter}
        timeFilter={timeFilter}
        setTimeFilter={setTimeFilter}
        search={search}
        setSearch={setSearch}
      />

      {/* LOADING */}

      {loading && (
        <div className="mt-10 text-[#8A847D] text-[14px]">Loading tasks...</div>
      )}

      {/* ERROR */}

      {error && <div className="mt-10 text-[#E86060] text-[14px]">{error}</div>}

      {/* TASK GROUPS */}

      {!loading && !error && (
        <div className="mt-8 flex flex-col gap-8">
          <TaskGroupEmployee
            title="IN_FOCUS"
            tasks={groupedTasks.IN_FOCUS}
            search={search}
            onOpenTask={handleOpenTask}
            role={role}
          />

          <TaskGroupEmployee
            title="QUEUED"
            tasks={groupedTasks.QUEUED}
            search={search}
            onOpenTask={handleOpenTask}
            role={role}
          />

          <TaskGroupEmployee
            title="COMMITTED"
            tasks={groupedTasks.COMMITTED}
            search={search}
            onOpenTask={handleOpenTask}
            role={role}
          />

          <TaskGroupEmployee
            title="PROOF_SUBMITTED"
            tasks={groupedTasks.PROOF_SUBMITTED}
            search={search}
            onOpenTask={handleOpenTask}
            role={role}
          />

          <TaskGroupEmployee
            title="VERIFIED"
            tasks={groupedTasks.VERIFIED}
            search={search}
            onOpenTask={handleOpenTask}
            role={role}
          />
        </div>
      )}

      {/* DRAWER */}

      <TaskDrawerEmployee
        open={openDrawer}
        onClose={() => setOpenDrawer(false)}
        taskId={selectedTask?._id}
        role={role}
      />
    </div>
  );
}

export default EmployeeWorkBoardPage;
