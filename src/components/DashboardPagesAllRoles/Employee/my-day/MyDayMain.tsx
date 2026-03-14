"use client";

import DayHeader from "./DayHeader";
import TaskList from "./TaskList";
import StatsRow from "./StatsRow";
import { useTask } from "@/hook/useTask";

type Props = {
  name: string;
};

export default function MyDayMain({ name }: Props) {
  const { task: tasks, loading, error, refetch } = useTask("today");

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <span className="text-muted text-[13px]">Loading your day...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <span className="text-[13px]" style={{ color: "#c0504f" }}>
          {error}
        </span>
      </div>
    );
  }

  const doneTasks = tasks.filter(
    (t) => t.status === "VERIFIED" || t.status === "CLOSED",
  );
  const overdueTasks = tasks.filter(
    (t) =>
      t.deadline &&
      new Date(t.deadline) < new Date() &&
      t.status !== "VERIFIED" &&
      t.status !== "CLOSED",
  );

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {" "}
      {/* ← only ONE wrapper */}
      <DayHeader name={name} taskCount={tasks.length} />
      <StatsRow
        total={tasks.length}
        done={doneTasks.length}
        overdue={overdueTasks.length}
      />
      <TaskList tasks={tasks} refetch={refetch} />
    </div>
  );
}
