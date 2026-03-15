"use client";

import { useState } from "react";
import { useTask, Task } from "@/hook/useTask";
import TasksHeader from "./TasksHeader";
import FilterTabs from "./FilterTabs";
import TaskTable from "./TaskTable";
import TaskDrawer from "./TaskDrawer";

export type FilterType = "all" | "focus" | "pending" | "done" | "rejected";

type Props = {
  name: string;
};

export default function TasksMain({ name }: Props) {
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

  // counts for each tab badge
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
      <TasksHeader name={name} totalCount={tasks.length} refetch={refetch} />

      <FilterTabs
        active={activeFilter}
        counts={counts}
        onChange={setActiveFilter}
      />

      <div
        className={`transition-all duration-200 ${selectedTask ? "mr-[360px]" : ""}`}
      >
        {loading && (
          <div className="flex items-center justify-center h-40">
            <p className="text-muted text-[13px]">Loading tasks...</p>
          </div>
        )}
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
