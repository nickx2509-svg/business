"use client";
import React from "react";
import DayHeader from "./DayHeader";
import { useTask } from "@/hook/useTask";
import StatsRow from "./StatsRow";
import TaskList from "./TaskList";
type Props = {
  name: string;
};
function MyDayMain({ name }: Props) {
  const { task: tasks, loading, error, refetch } = useTask("today");
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted text-[13px]">Loading your day...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-[13px]" style={{ color: "#c0504f" }}>
          {error}
        </p>
      </div>
    );
  }

  const done = tasks.filter(
    (t) => t.status === "VERIFIED" || t.status === "CLOSED",
  ).length;

  const overdue = tasks.filter(
    (t) =>
      t.deadline &&
      new Date(t.deadline) < new Date() &&
      t.status !== "VERIFIED" &&
      t.status !== "CLOSED",
  ).length;
  return (
    <div>
      <div className="p-8 max-w-5xl mx-auto">
        <DayHeader name={name} taskCount={tasks.length} />
        <StatsRow total={tasks.length} done={done} overdue={overdue} />
        <TaskList tasks={tasks} refetch={refetch} />
      </div>
    </div>
  );
}

export default MyDayMain;
