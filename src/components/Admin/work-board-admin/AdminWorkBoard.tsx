"use client";

import React, { useState } from "react";
import Filter from "./Filter";
import { Activity } from "lucide-react";
import { tasks } from "./task-data";
import TaskGroup from "./TaskGroup";
import TaskDrawer from "./TaskDrawer";
import { useTask } from "../../../hook/useTask";
import { usePeople } from "../../../hook/usePeople";
import { useUnits } from "../../../hook/useUnits";
import { useCurrentUser } from "../../../hook/useCurrentUser";

function AdminWorkBoard() {
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [unitFilter, setUnitFilter] = useState("All Units");
  const [peopleFilter, setPeopleFilter] = useState("All People");
  const [priorityFilter, setPriorityFilter] = useState("All Priority");

  const [openDrawer, setOpenDrawer] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const [search, setSearch] = useState("");

  const apiStatus = statusFilter === "All Status" ? undefined : statusFilter;

  const apiPriority =
    priorityFilter === "All Priority" ? undefined : priorityFilter;

  const {
    task: tasks,
    role,
    loading,
    error,
    refetch,
  } = useTask({
    view: "all",
    status: apiStatus,
    priority: apiPriority,
  });
  const { people } = usePeople();
  const { units } = useUnits();
  const { user: currentUser } = useCurrentUser();

  function handleOpenTask(taskId: string) {
    setSelectedTaskId(taskId);
    setOpenDrawer(true);
  }

  const selectedTask = tasks.find((task) => task._id === selectedTaskId);

  const filteredTasks = tasks.filter((task: any) => {
    const assignee = task.assignedToUserId?.name || "Unknown";

    // STATUS FILTER
    const matchesStatus =
      statusFilter === "All Status" || task.status === statusFilter;

    // PRIORITY FILTER
    const matchesPriority =
      priorityFilter === "All Priority" || task.priority === priorityFilter;

    // PEOPLE FILTER
    // PEOPLE FILTER

    const matchesPeople =
      peopleFilter === "All People" ||
      (peopleFilter === "My Work" &&
        task.assignedToUserId?._id === currentUser?.id) ||
      task.assignedToUserId?.name === peopleFilter;

    // SEARCH
    const searchValue = search.toLowerCase();

    const matchesSearch =
      task.title.toLowerCase().includes(searchValue) ||
      assignee.toLowerCase().includes(searchValue);

    return matchesStatus && matchesPriority && matchesPeople && matchesSearch;
  });

  return (
    <div className="p-3">
      {/* ── HEADING ───────────────────────────── */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-[6px] h-[6px] rounded-full bg-[#52C48A] animate-pulse" />

            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#504E4A]">
              Live Operations
            </span>
          </div>

          <h1 className="font-heading text-[28px] font-semibold text-[#F5F3EF] tracking-[-0.025em] leading-tight">
            Everything In Motion
          </h1>

          <p className="text-[13px] text-[#504E4A] mt-2 font-sans">
            {filteredTasks.length} workflows · 3 units · 3 on hold
          </p>
        </div>

        {/* LIVE BADGE */}

        <div className="flex items-center gap-2 mt-1 px-3 py-1.5 rounded-lg bg-[#52C48A]/10 border border-[#52C48A]/20">
          <Activity size={13} className="text-[#52C48A]" />

          <span className="text-[12px] font-medium text-[#52C48A]">Live</span>
        </div>
      </div>
      {/* ── FILTER ───────────────────────────── */}
      <div className="pt-10 mt-2">
        <Filter
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          unitFilter={unitFilter}
          setUnitFilter={setUnitFilter}
          peopleFilter={peopleFilter}
          setPeopleFilter={setPeopleFilter}
          priorityFilter={priorityFilter}
          setPriorityFilter={setPriorityFilter}
          search={search}
          setSearch={setSearch}
          people={people}
          units={units}
        />
      </div>
      {/* ── DIVIDER ───────────────────────────── */}
      <div className="h-[1px] bg-[#2A2A27] mt-6" />
      {/* ── TASK PREVIEW ───────────────────────── */}
      {/* ── TASK GROUPS ───────────────────────── */}
      <div className="mt-8 flex flex-col gap-8">
        {filteredTasks.length === 0 ? (
          <div
            className="
        w-full
        h-[240px]
        rounded-2xl
        border border-[#2B2B28]
        bg-[#232320]
        flex items-center justify-center
      "
          >
            <div className="text-center">
              <h3 className="text-[#F5F3EF] text-lg font-medium">
                No Tasks Found
              </h3>

              <p className="text-[#6B6761] text-sm mt-2">
                Try changing filters or search
              </p>
            </div>
          </div>
        ) : (
          <>
            <TaskGroup
              title="IN_FOCUS"
              tasks={filteredTasks.filter((task) => task.status === "IN_FOCUS")}
              search={search}
              onOpenTask={handleOpenTask}
            />

            <TaskGroup
              title="QUEUED"
              tasks={filteredTasks.filter((task) => task.status === "QUEUED")}
              search={search}
              onOpenTask={handleOpenTask}
              role={role}
            />

            <TaskGroup
              title="COMMITTED"
              tasks={filteredTasks.filter(
                (task) => task.status === "COMMITTED",
              )}
              search={search}
              onOpenTask={handleOpenTask}
              role={role}
            />

            <TaskGroup
              title="PROOF_SUBMITTED"
              tasks={filteredTasks.filter(
                (task) => task.status === "PROOF_SUBMITTED",
              )}
              search={search}
              onOpenTask={handleOpenTask}
              role={role}
            />

            <TaskGroup
              title="BLOCKED"
              tasks={filteredTasks.filter((task) => task.status === "BLOCKED")}
              search={search}
              onOpenTask={handleOpenTask}
              role={role}
            />

            <TaskGroup
              title="VERIFIED"
              tasks={filteredTasks.filter((task) => task.status === "VERIFIED")}
              search={search}
              onOpenTask={handleOpenTask}
              role={role}
            />

            <TaskGroup
              title="REJECTED"
              tasks={filteredTasks.filter((task) => task.status === "REJECTED")}
              search={search}
              onOpenTask={handleOpenTask}
              role={role}
            />

            <TaskGroup
              title="CLOSED"
              tasks={filteredTasks.filter((task) => task.status === "CLOSED")}
              search={search}
              onOpenTask={handleOpenTask}
              role={role}
            />
          </>
        )}
      </div>
      <TaskDrawer
        open={openDrawer}
        onClose={() => setOpenDrawer(false)}
        task={selectedTask}
        refetch={refetch}
      />{" "}
    </div>
  );
}

export default AdminWorkBoard;
