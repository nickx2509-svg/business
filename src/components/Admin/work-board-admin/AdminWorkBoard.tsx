"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  Users2,
  GitBranch,
  FolderKanban,
  Building2,
} from "lucide-react";
import Filter from "./Filter";
import TaskGroup from "./TaskGroup";
import TaskDrawer from "./TaskDrawer";
import { workBoardTasks } from "./task-data";
import { getDepartmentColor } from "../../../lib/task-status";
import { useTask } from "../../../hook/useTask";

// Operational order: things that need a decision surface first, terminal
// states sink to the bottom (matches TaskGroup's own default-collapsed
// logic for VERIFIED / REJECTED / CLOSED).
const GROUP_ORDER = [
  "BLOCKED",
  "IN_FOCUS",
  "PAUSED",
  "PROOF_SUBMITTED",
  "COMMITTED",
  "QUEUED",
  "VERIFIED",
  "REJECTED",
  "CLOSED",
];

function StatChip({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span
        className="w-[7px] h-[7px] rounded-full flex-shrink-0"
        style={{ background: color }}
      />
      <span className="text-[13px] text-[#8A8780]">
        {label}
        <span className="ml-2 text-[#EDEBE6] font-semibold">{value}</span>
      </span>
    </div>
  );
}

function AdminWorkBoard() {
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [unitFilter, setUnitFilter] = useState("All Units");
  const [peopleFilter, setPeopleFilter] = useState("All People");
  const [priorityFilter, setPriorityFilter] = useState("All Priority");

  const [openDrawer, setOpenDrawer] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const { tasks, role, loading, error, refetch } = useTask();

  function handleOpenTask(taskId: string) {
    setSelectedTaskId(taskId);
    setOpenDrawer(true);
  }

  const selectedTask = tasks.find((task) => task.id === selectedTaskId);

  const peopleOptions = useMemo(
    () =>
      Array.from(new Set(tasks.map((t) => t.assignedTo))).map((name) => ({
        id: name,
        name,
      })),
    [tasks],
  );

  const unitOptions = useMemo(
    () =>
      Array.from(new Set(tasks.map((t) => t.teamName))).map((name) => ({
        id: name,
        name,
      })),
    [tasks],
  );

  const filteredTasks = tasks.filter((task) => {
    const matchesStatus =
      statusFilter === "All Status" || task.status === statusFilter;
    const matchesPriority =
      priorityFilter === "All Priority" || task.priority === priorityFilter;
    const matchesUnit =
      unitFilter === "All Units" || task.teamName === unitFilter;
    const matchesPeople =
      peopleFilter === "All People" || task.assignedTo === peopleFilter;

    const searchValue = search.toLowerCase();
    const matchesSearch =
      task.title.toLowerCase().includes(searchValue) ||
      task.assignedTo.toLowerCase().includes(searchValue) ||
      task.departmentName.toLowerCase().includes(searchValue);

    return (
      matchesStatus &&
      matchesPriority &&
      matchesUnit &&
      matchesPeople &&
      matchesSearch
    );
  });

  const groupedByStatus = useMemo(() => {
    const map: Record<string, typeof filteredTasks> = {};
    for (const status of GROUP_ORDER) {
      map[status] = filteredTasks.filter((t) => t.status === status);
    }
    return map;
  }, [filteredTasks]);

  const teamCount = new Set(tasks.map((t) => t.teamName)).size;
  const peopleCount = new Set(tasks.map((t) => t.assignedTo)).size;
  const projectCount = new Set(tasks.map((t) => t.projectName)).size;
  const departments = useMemo(
    () => Array.from(new Set(tasks.map((t) => t.departmentName))),
    [tasks],
  );
  const blockedCount = tasks.filter((t) => t.status === "BLOCKED").length;

  return (
    <div className="p-3">
      {/* ── HEADING ───────────────────────────── */}
      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-[6px] h-[6px] rounded-full bg-[#6FA383] animate-pulse" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#56534D]">
              Live Operations
            </span>
          </div>

          <h1 className="font-heading text-[28px] font-semibold text-[#EDEBE6] tracking-[-0.025em] leading-tight">
            Everything In Motion
          </h1>

          <p className="text-[13px] text-[#56534D] mt-2 font-sans">
            {filteredTasks.length} workflows · {teamCount} teams ·{" "}
            {blockedCount} on hold
          </p>
        </div>

        <div className="flex items-center gap-2 mt-1 px-3 py-1.5 rounded-lg bg-[#6FA383]/10 border border-[#6FA383]/20">
          <Activity size={13} className="text-[#6FA383]" />
          <span className="text-[12px] font-medium text-[#6FA383]">Live</span>
        </div>
      </div>

      {/* ── STAT STRIP ───────────────────────────── */}
      <div
        className="
          mt-8 rounded-[18px] border border-[#2E2E2B] bg-[#232320]
          px-5 py-4 flex items-center gap-8 flex-wrap
        "
      >
        <StatChip
          icon={<GitBranch size={11} />}
          label="Teams"
          value={teamCount}
          color="#D3A566"
        />
        <div className="w-[1px] h-[18px] bg-[#2C2C2B]" />
        <StatChip
          icon={<Users2 size={11} />}
          label="People"
          value={peopleCount}
          color="#6FA383"
        />
        <div className="w-[1px] h-[18px] bg-[#2C2C2B]" />
        <StatChip
          icon={<FolderKanban size={11} />}
          label="Projects"
          value={projectCount}
          color="#9EC4F2"
        />
        <div className="w-[1px] h-[18px] bg-[#2C2C2B]" />
        <StatChip
          icon={<Building2 size={11} />}
          label="Departments"
          value={departments.length}
          color="#B99AE0"
        />
      </div>

      {/* department breakdown — quick visual scan of where the load sits,
         each dot keyed to the exact same department color used on every
         task card and on the Project page */}
      <div className="flex flex-wrap items-center gap-2 mt-3">
        {departments.map((dept) => {
          const count = tasks.filter((t) => t.departmentName === dept).length;
          const color = getDepartmentColor(dept);
          return (
            <span
              key={dept}
              className="inline-flex items-center gap-1.5 px-2.5 h-[24px] rounded-[7px] text-[11px] font-medium"
              style={{
                background: `${color}14`,
                border: `1px solid ${color}30`,
                color,
              }}
            >
              {dept}
              <span className="opacity-70">· {count}</span>
            </span>
          );
        })}
      </div>

      {/* ── FILTER ───────────────────────────── */}
      <div className="pt-8 mt-4">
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
          people={peopleOptions}
          units={unitOptions}
        />
      </div>

      <div className="h-[1px] bg-[#2A2A27] mt-6" />

      {/* ── TASK GROUPS ───────────────────────── */}
      <div className="mt-8 flex flex-col gap-8">
        {filteredTasks.length === 0 ? (
          <div className="w-full h-[240px] rounded-2xl border border-[#2B2B28] bg-[#1C1A19] flex items-center justify-center">
            <div className="text-center">
              <h3 className="text-[#EDEBE6] text-lg font-medium">
                No tasks found
              </h3>
              <p className="text-[#6B6761] text-sm mt-2">
                Try changing filters or search
              </p>
            </div>
          </div>
        ) : (
          GROUP_ORDER.map((status) => (
            <TaskGroup
              key={status}
              title={status}
              tasks={groupedByStatus[status]}
              search={search}
              onOpenTask={handleOpenTask}
              role="ADMIN"
            />
          ))
        )}
      </div>

      <TaskDrawer
        open={openDrawer}
        onClose={() => setOpenDrawer(false)}
        task={selectedTask}
        refetch={() => {}}
      />
    </div>
  );
}

export default AdminWorkBoard;
