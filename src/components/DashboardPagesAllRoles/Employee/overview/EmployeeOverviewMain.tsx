"use client";

import { useTask } from "@/hook/useTask";
import EmployeeStatsRow from "./EmployeeStatsRow";
import TodayTaskQuickList from "./TodayTaskQuickList";
import QuickLinks from "./QuickLinks";
import StatsSkeleton from "../../Layout/skeletons/StatsSkeleton";
import EmployeeOverviewHeader from "./EmployeeOverviewHeader";
import TaskTableSkeleton from "../../Layout/skeletons/TaskTableSkeleton";

type Props = { name: string };

export default function EmployeeOverviewMain({ name }: Props) {
  const { task: tasks, loading, error, refetch } = useTask("today");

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
  const focusTasks = tasks.filter((t) => t.status === "IN_FOCUS");
  const pendingTasks = tasks.filter(
    (t) =>
      t.status === "QUEUED" ||
      t.status === "COMMITTED" ||
      t.status === "IN_FOCUS" ||
      t.status === "PROOF_SUBMITTED",
  );

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-[13px]" style={{ color: "#c0504f" }}>
          {error}
        </p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <EmployeeOverviewHeader name={name} />

      {loading ? (
        <StatsSkeleton />
      ) : (
        <EmployeeStatsRow
          total={tasks.length}
          done={doneTasks.length}
          inFocus={focusTasks.length}
          overdue={overdueTasks.length}
        />
      )}

      <div className="grid grid-cols-[1fr_280px] gap-6 mt-2">
        <div>
          <p
            className="text-[11px] font-medium uppercase tracking-widest mb-3"
            style={{ color: "#444" }}
          >
            Today's tasks
          </p>
          {loading ? (
            <TaskTableSkeleton />
          ) : (
            <TodayTaskQuickList tasks={pendingTasks} refetch={refetch} />
          )}
        </div>

        <QuickLinks />
      </div>
    </div>
  );
}
