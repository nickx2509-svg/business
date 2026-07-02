"use client";
import { Activity } from "lucide-react";
import React, { useState } from "react";
import ManagerFilter from "./ManagerFilter";
import ManagerTaskGroup from "./ManagerTaskGroup";
import TaskDrawerManager from "./TaskDrawerManager";
import { useManagerTasks } from "../../../hook/manager/work-board/useManagerTasks";

function ManagerWorkBoardPage() {
  const people = ["My Team", "Riya Sharma", "Ahmed Khan", "Priya Patel"];

  const units = ["All Units", "Engineering", "Design", "Marketing"];

  const [statusFilter, setStatusFilter] = useState("All Status");
  const [unitFilter, setUnitFilter] = useState("All Units");
  const [peopleFilter, setPeopleFilter] = useState("My Team");
  const [priorityFilter, setPriorityFilter] = useState("All Priority");

  const [search, setSearch] = useState("");
  const { tasks, loading, error } = useManagerTasks(
    statusFilter,
    priorityFilter,
    search,
  );
  const managerStats = {
    activeTasks: 142,
    awaitingReview: 18,
    blocked: 4,
    dueToday: 11,
  };

  const groupedTasks = {
    IN_FOCUS: tasks.filter((task: any) => task.status === "IN_FOCUS"),

    QUEUED: tasks.filter((task: any) => task.status === "QUEUED"),

    COMMITTED: tasks.filter((task: any) => task.status === "COMMITTED"),

    PROOF_SUBMITTED: tasks.filter(
      (task: any) => task.status === "PROOF_SUBMITTED",
    ),

    BLOCKED: tasks.filter((task: any) => task.status === "BLOCKED"),

    VERIFIED: tasks.filter((task: any) => task.status === "VERIFIED"),
  };

  const [openDrawer, setOpenDrawer] = useState(false);

  const [selectedTask, setSelectedTask] = useState<any>(null);

  function handleOpenTask(taskId: string) {
    const task = tasks.find((t: any) => t._id === taskId);
    if (!task) return;

    setSelectedTask(task);

    setOpenDrawer(true);
  }
  if (loading) {
    return (
      <div
        className="
        flex
        items-center
        justify-center
        h-[500px]
      "
      >
        <p className="text-[#8A847D]">Loading team tasks...</p>
      </div>
    );
  }
  return (
    <div className="p-3">
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-[6px] h-[6px] rounded-full bg-[#52C48A] animate-pulse" />

            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#504E4A]">
              Live Operations
            </span>
          </div>

          <h1 className="font-heading text-[28px] font-semibold text-[#F5F3EF] tracking-[-0.025em] leading-tight">
            Team Operations{" "}
          </h1>

          <p className="text-[13px] text-[#504E4A] mt-2 font-sans">
            Monitor workload, review submissions, unblock execution and keep
            delivery moving.{" "}
          </p>
        </div>

        {/* LIVE BADGE */}

        <div className="flex items-center gap-2 mt-1 px-3 py-1.5 rounded-lg bg-[#52C48A]/10 border border-[#52C48A]/20">
          <Activity size={13} className="text-[#52C48A]" />

          <span className="text-[12px] font-medium text-[#52C48A]">
            14 Members Online
          </span>
        </div>
      </div>
      {/* OPERATIONS STRIP */}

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
            Active Tasks
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {managerStats.activeTasks}
            </span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#E8A030]" />

          <span className="text-[13px] text-[#77726B]">
            Awaiting Review
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {managerStats.awaitingReview}
            </span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#E86060]" />

          <span className="text-[13px] text-[#77726B]">
            Blocked
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {managerStats.blocked}
            </span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#52C48A]" />

          <span className="text-[13px] text-[#77726B]">
            Due Today
            <span className="ml-2 text-[#F5F3EF] font-semibold">
              {managerStats.dueToday}
            </span>
          </span>
        </div>
      </div>
      <div className="mt-8">
        <ManagerFilter
          people={people}
          units={units}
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
        />
      </div>
      <div className="mt-8 flex flex-col gap-8">
        {groupedTasks.IN_FOCUS.length > 0 && (
          <ManagerTaskGroup
            title="IN_FOCUS"
            tasks={groupedTasks.IN_FOCUS}
            onOpenTask={handleOpenTask}
            role="MANAGER"
          />
        )}
        {groupedTasks.QUEUED.length > 0 && (
          <ManagerTaskGroup
            title="QUEUED"
            tasks={groupedTasks.QUEUED}
            onOpenTask={handleOpenTask}
            role="MANAGER"
          />
        )}

        {groupedTasks.COMMITTED.length > 0 && (
          <ManagerTaskGroup
            title="COMMITTED"
            tasks={groupedTasks.COMMITTED}
            onOpenTask={handleOpenTask}
            role="MANAGER"
          />
        )}

        {groupedTasks.PROOF_SUBMITTED.length > 0 && (
          <ManagerTaskGroup
            title="PROOF_SUBMITTED"
            tasks={groupedTasks.PROOF_SUBMITTED}
            onOpenTask={handleOpenTask}
            role="MANAGER"
          />
        )}

        {groupedTasks.BLOCKED.length > 0 && (
          <ManagerTaskGroup
            title="BLOCKED"
            tasks={groupedTasks.BLOCKED}
            onOpenTask={handleOpenTask}
            role="MANAGER"
          />
        )}

        {groupedTasks.VERIFIED.length > 0 && (
          <ManagerTaskGroup
            title="VERIFIED"
            tasks={groupedTasks.VERIFIED}
            onOpenTask={handleOpenTask}
            role="MANAGER"
          />
        )}

        {tasks.length === 0 && (
          <div
            className="
      mt-8

      rounded-[24px]

      border border-[#32322F]

      bg-[#262624]

      p-10

      text-center
    "
          >
            <h3
              className="
        text-[#F5F3EF]
        text-[18px]
        font-semibold
      "
            >
              No Tasks Found
            </h3>

            <p
              className="
        mt-3

        text-[#8A847D]

        text-[13px]
      "
            >
              No tasks match the current filters or no work has been assigned to
              your team yet.
            </p>
          </div>
        )}
      </div>
      <TaskDrawerManager
        open={openDrawer}
        onClose={() => setOpenDrawer(false)}
        task={selectedTask}
      />
    </div>
  );
}

export default ManagerWorkBoardPage;
