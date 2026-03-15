"use client";

import { useState } from "react";
import { useTask, Task } from "@/hook/useTask";

import TaskDrawer from "@/components/DashboardPagesAllRoles/Admin/Tasks/AdminTaskDrawer";

import FilterTabs from "@/components/DashboardPagesAllRoles/Employee/tasks/FilterTabs";
import TaskTable from "@/components/DashboardPagesAllRoles/Employee/tasks/TaskTable";

import { FilterType } from "@/components/DashboardPagesAllRoles/Employee/tasks/MainTasksPage";
import TaskTableSkeleton from "../../Layout/skeletons/TaskTableSkeleton";
import AdminTasksHeader from "./AdminTasksHeader";

type Props = { name: string };

export default function AdminMainTaskPage({ name }: Props) {
  const { task: tasks, loading, error, refetch } = useTask("all");
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const filteredTasks = tasks.filter((t) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "focus") return t.status === "IN_FOCUS";
    if (activeFilter === "pending")
      return t.status === "QUEUED" || t.status === "COMMITTED";
    if (activeFilter === "done")
      return t.status === "VERIFIED" || t.status === "CLOSED";
    if (activeFilter === "rejected") return t.status === "REJECTED";
    return true;
  });

  const counts = {
    all: tasks.length,
    focus: tasks.filter((t) => t.status === "IN_FOCUS").length,
    pending: tasks.filter(
      (t) => t.status === "QUEUED" || t.status === "COMMITTED",
    ).length,
    done: tasks.filter((t) => t.status === "VERIFIED" || t.status === "CLOSED")
      .length,
    rejected: tasks.filter((t) => t.status === "REJECTED").length,
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <AdminTasksHeader name={name} totalCount={tasks.length} />

      <FilterTabs
        active={activeFilter}
        counts={counts}
        onChange={setActiveFilter}
      />

      <div
        className={`transition-all duration-200 ${selectedTask ? "mr-[360px]" : ""}`}
      >
        {loading && <TaskTableSkeleton />}

        {error && (
          <div className="flex items-center justify-center h-40">
            <p className="text-[13px]" style={{ color: "#c0504f" }}>
              {error}
            </p>
          </div>
        )}

        {!loading && !error && (
          <TaskTable
            tasks={filteredTasks}
            selectedTaskId={selectedTask?._id ?? null}
            onRowClick={(task) =>
              setSelectedTask(selectedTask?._id === task._id ? null : task)
            }
          />
        )}
      </div>

      {selectedTask && (
        <TaskDrawer
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          refetch={() => {
            refetch();
            setSelectedTask(null);
          }}
        />
      )}
    </div>
  );
}
