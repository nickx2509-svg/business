"use client";

import React, { useMemo, useState } from "react";
import { Activity } from "lucide-react";
import ManagerFilter from "./ManagerFilter";
import ManagerTaskGroup from "./ManagerTaskGroup";
import TaskDrawerManager from "./TaskDrawerManager";
import { useManagerTasks } from "../../../hook/manager/work-board/useManagerTasks";
import { ManagerTask } from "./manager-task-data";

// Operational order: what needs a manager's decision surfaces first.
const GROUP_ORDER = [
  "BLOCKED",
  "PROOF_SUBMITTED",
  "IN_FOCUS",
  "COMMITTED",
  "QUEUED",
  "VERIFIED",
  "REJECTED",
  "CLOSED",
];

function StatChip({
  color,
  label,
  value,
}: {
  color: string;
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center gap-2">
      <div
        className="w-[7px] h-[7px] rounded-full flex-shrink-0"
        style={{ background: color }}
      />
      <span className="text-[13px] text-[#77726B]">
        {label}
        <span className="ml-2 text-[#F5F3EF] font-semibold">{value}</span>
      </span>
    </div>
  );
}

function ManagerWorkBoardPage() {
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [unitFilter, setUnitFilter] = useState("All Units");
  const [peopleFilter, setPeopleFilter] = useState("My Team");
  const [priorityFilter, setPriorityFilter] = useState("All Priority");
  const [search, setSearch] = useState("");

  const [openDrawer, setOpenDrawer] = useState(false);
  const [selectedTask, setSelectedTask] = useState<ManagerTask | null>(null);
  const { tasks, loading, error, people, units } = useManagerTasks(
    statusFilter,
    priorityFilter,
    unitFilter,
    peopleFilter,
    search,
  );
  const peopleNames = useMemo(
    () =>
      Array.from(
        new Set(tasks.map((t) => t.assignedToUserId?.name).filter(Boolean)),
      ) as string[],
    [tasks],
  );
  const unitNames = useMemo(
    () =>
      Array.from(new Set(tasks.map((t) => t.unit).filter(Boolean))) as string[],
    [tasks],
  );

  function handleOpenTask(taskId: string) {
    const task = tasks.find((t) => t._id === taskId);
    if (!task) return;
    setSelectedTask(task);
    setOpenDrawer(true);
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesStatus =
      statusFilter === "All Status" || task.status === statusFilter;
    const matchesPriority =
      priorityFilter === "All Priority" || task.priority === priorityFilter;
    const matchesUnit = unitFilter === "All Units" || task.unit === unitFilter;
    const matchesPeople =
      peopleFilter === "My Team" ||
      task.assignedToUserId?.name === peopleFilter;

    const value = search.toLowerCase();
    const matchesSearch =
      task.title.toLowerCase().includes(value) ||
      (task.assignedToUserId?.name || "").toLowerCase().includes(value) ||
      (task.projectId?.title || "").toLowerCase().includes(value);

    return (
      matchesStatus &&
      matchesPriority &&
      matchesUnit &&
      matchesPeople &&
      matchesSearch
    );
  });

  const groupedTasks = useMemo(() => {
    const map: Record<string, ManagerTask[]> = {};
    for (const status of GROUP_ORDER) {
      map[status] = filteredTasks.filter((t) => t.status === status);
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredTasks]);

  // Stats computed live from the dataset instead of hardcoded numbers —
  // this is what a real API response will drive later, so the page
  // already behaves correctly rather than needing a rewrite.
  const todayStr = new Date().toDateString();
  const managerStats = {
    activeTasks: tasks.filter((t) =>
      ["IN_FOCUS", "COMMITTED", "QUEUED"].includes(t.status),
    ).length,
    awaitingReview: tasks.filter((t) => t.status === "PROOF_SUBMITTED").length,
    blocked: tasks.filter((t) => t.status === "BLOCKED").length,
    dueToday: tasks.filter(
      (t) => t.deadline && new Date(t.deadline).toDateString() === todayStr,
    ).length,
  };

  return (
    <div className="p-3">
      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-[6px] h-[6px] rounded-full bg-[#9B80E8] animate-pulse" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#504E4A]">
              Live Operations
            </span>
          </div>

          <h1 className="font-heading text-[28px] font-semibold text-[#F5F3EF] tracking-[-0.025em] leading-tight">
            Team Operations
          </h1>

          <p className="text-[13px] text-[#504E4A] mt-2 font-sans">
            Monitor workload, review submissions, unblock execution and keep
            delivery moving.
          </p>
        </div>

        {/* signature violet badge — the one deliberate color swap that
           tells the Manager board apart from the Admin board's green */}
        <div className="flex items-center gap-2 mt-1 px-3 py-1.5 rounded-lg bg-[#9B80E8]/10 border border-[#9B80E8]/20">
          <Activity size={13} className="text-[#9B80E8]" />
          <span className="text-[12px] font-medium text-[#9B80E8]">
            {peopleNames.length} Members Online
          </span>
        </div>
      </div>

      {/* OPERATIONS STRIP */}
      <div className="rounded-[18px] border border-[#2E2E2B] bg-[#232320] px-5 py-4 flex items-center gap-8 flex-wrap">
        <StatChip
          color="#6DB2F8"
          label="Active Tasks"
          value={managerStats.activeTasks}
        />
        <div className="w-[1px] h-[18px] bg-[#343431]" />
        <StatChip
          color="#E8884A"
          label="Awaiting Review"
          value={managerStats.awaitingReview}
        />
        <div className="w-[1px] h-[18px] bg-[#343431]" />
        <StatChip
          color="#E86060"
          label="Blocked"
          value={managerStats.blocked}
        />
        <div className="w-[1px] h-[18px] bg-[#343431]" />
        <StatChip
          color="#52C48A"
          label="Due Today"
          value={managerStats.dueToday}
        />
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
        {filteredTasks.length === 0 ? (
          <div className="mt-8 rounded-[24px] border border-[#32322F] bg-[#262624] p-10 text-center">
            <h3 className="text-[#F5F3EF] text-[18px] font-semibold">
              No Tasks Found
            </h3>
            <p className="mt-3 text-[#8A847D] text-[13px]">
              No tasks match the current filters or no work has been assigned to
              your team yet.
            </p>
          </div>
        ) : (
          GROUP_ORDER.map((status) => (
            <ManagerTaskGroup
              key={status}
              title={status}
              tasks={groupedTasks[status]}
              search={search}
              onOpenTask={handleOpenTask}
              role="MANAGER"
            />
          ))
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
