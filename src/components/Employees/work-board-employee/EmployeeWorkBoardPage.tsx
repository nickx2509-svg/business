"use client";

import React, { useMemo, useState } from "react";
import { Activity } from "lucide-react";
import Filter from "./Filter";
import TaskGroupEmployee from "./TaskGroupEmployee";
import TaskDrawerEmployee from "./TaskDrawerEmployee";
import { EmployeeTask, employeeTasks } from "./employee-task-data";
import { useEmployeeTasks } from "../../../hook/employee/workboard/useEmployeeTasks";

// Employee's own order of attention: what I'm doing right now, first.
const GROUP_ORDER = [
  "IN_FOCUS",
  "QUEUED",
  "COMMITTED",
  "PROOF_SUBMITTED",
  "VERIFIED",
];

function matchesTimeFilter(task: EmployeeTask, timeFilter: string): boolean {
  if (timeFilter === "All Time") return true;
  if (!task.deadline) return false;

  const due = new Date(task.deadline);
  const now = new Date();
  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOfDay(due) - startOfDay(now)) / 86400000);

  if (timeFilter === "Overdue") return diffDays < 0;
  if (timeFilter === "Due Today") return diffDays === 0;
  if (timeFilter === "Due This Week") return diffDays >= 0 && diffDays <= 7;
  return true;
}

function EmployeeWorkBoardPage() {
  const { tasks } = useEmployeeTasks();
  const role = "EMPLOYEE";

  const units = useMemo(
    () =>
      Array.from(new Set(tasks.map((t) => t.unit).filter(Boolean))) as string[],
    [tasks],
  );

  const [openDrawer, setOpenDrawer] = useState(false);
  const [selectedTask, setSelectedTask] = useState<EmployeeTask | null>(null);

  const [statusFilter, setStatusFilter] = useState("All Status");
  const [priorityFilter, setPriorityFilter] = useState("All Priority");
  const [unitFilter, setUnitFilter] = useState("All Units");
  const [timeFilter, setTimeFilter] = useState("All Time");
  const [search, setSearch] = useState("");

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesStatus =
        statusFilter === "All Status" || task.status === statusFilter;
      const matchesPriority =
        priorityFilter === "All Priority" || task.priority === priorityFilter;
      const matchesUnit =
        unitFilter === "All Units" || task.unit === unitFilter;
      const matchesTime = matchesTimeFilter(task, timeFilter);

      const value = search.toLowerCase();
      const matchesSearch =
        task.title.toLowerCase().includes(value) ||
        (task.unit || "").toLowerCase().includes(value) ||
        (task.department || "").toLowerCase().includes(value) ||
        (task.projectId?.title || "").toLowerCase().includes(value);

      return (
        matchesStatus &&
        matchesPriority &&
        matchesUnit &&
        matchesTime &&
        matchesSearch
      );
    });
  }, [tasks, statusFilter, priorityFilter, unitFilter, timeFilter, search]);

  function handleOpenTask(taskId: string) {
    const foundTask = filteredTasks.find((t) => t._id === taskId);
    if (!foundTask) return;
    setSelectedTask(foundTask);
    setOpenDrawer(true);
  }

  const groupedTasks = useMemo(() => {
    const map: Record<string, EmployeeTask[]> = {};
    for (const status of GROUP_ORDER) {
      map[status] = filteredTasks.filter((t) => t.status === status);
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredTasks]);

  return (
    <div className="p-3">
      {/* HEADER */}
      <div className="flex items-start justify-between mb-2 flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-[6px] h-[6px] rounded-full bg-[#E8A030] animate-pulse" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#504E4A]">
              My Work
            </span>
          </div>

          <h1 className="font-heading text-[28px] font-semibold text-[#F5F3EF] tracking-[-0.025em] leading-tight">
            Everything In Motion
          </h1>

          <p className="text-[13px] text-[#504E4A] mt-2 font-sans">
            {filteredTasks.length} tasks · {groupedTasks.IN_FOCUS.length} in
            focus right now
          </p>
        </div>

        {/* signature amber badge — the deliberate color swap that tells
           this board apart from Admin's green and Manager's violet */}
        <div className="flex items-center gap-2 mt-1 px-3 py-1.5 rounded-lg bg-[#E8A030]/10 border border-[#E8A030]/20">
          <Activity size={13} className="text-[#E8A030]" />
          <span className="text-[12px] font-medium text-[#E8A030]">Live</span>
        </div>
      </div>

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
        {/* MY TEAMS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#8ABEF5]" />

          <span className="text-[13px] text-[#77726B]">
            My Teams
            <span className="ml-2 text-[#F5F3EF] font-semibold">2</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* PROJECTS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#73D29F]" />

          <span className="text-[13px] text-[#77726B]">
            Projects
            <span className="ml-2 text-[#F5F3EF] font-semibold">5</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* TEAM MEMBERS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#B996FF]" />

          <span className="text-[13px] text-[#77726B]">
            Team Members
            <span className="ml-2 text-[#F5F3EF] font-semibold">27</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* MY TASKS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#F0B85A]" />

          <span className="text-[13px] text-[#77726B]">
            My Active Tasks
            <span className="ml-2 text-[#F5F3EF] font-semibold">8</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* MANAGERS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#B9B2AA]" />

          <span className="text-[13px] text-[#77726B]">
            Managers
            <span className="ml-2 text-[#F5F3EF] font-semibold">2</span>
          </span>
        </div>
      </div>

      {/* FILTER */}
      <div className="mt-8">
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
          units={units}
        />
      </div>

      {/* TASK GROUPS */}
      <div className="mt-8 flex flex-col gap-8">
        {filteredTasks.length === 0 ? (
          <div className="rounded-[24px] border border-[#32322F] bg-[#262624] p-10 text-center">
            <h3 className="text-[#F5F3EF] text-[18px] font-semibold">
              No Tasks Found
            </h3>
            <p className="mt-3 text-[#8A847D] text-[13px]">
              Try changing your filters or search.
            </p>
          </div>
        ) : (
          GROUP_ORDER.map((status) => (
            <TaskGroupEmployee
              key={status}
              title={status}
              tasks={groupedTasks[status]}
              search={search}
              onOpenTask={handleOpenTask}
              role={role}
            />
          ))
        )}
      </div>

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
