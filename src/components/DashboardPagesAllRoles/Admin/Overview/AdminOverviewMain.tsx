"use client";

import { useAdminOverview } from "@/hook/useAdminOverview";
import { useTask } from "@/hook/useTask";
import AdminOverviewHeader from "./AdminOverviewHeader";
import AdminStatsRow from "./AdminStatesRow";
import StatsSkeleton from "@/components/DashboardPagesAllRoles/Layout/skeletons/StatsSkeleton";
import TeamHealthList from "./TeamHealthList";
import TeamHealthSkeleton from "@/components/DashboardPagesAllRoles/Layout/skeletons/TeamHealthSkeleton";

type Props = { name: string };

export default function AdminOverviewMain({ name }: Props) {
  const { teams, loading, error } = useAdminOverview();
  const { task: tasks, loading: tasksLoading } = useTask("all");

  const isLoading = loading || tasksLoading;

  const pendingProofs = tasks.filter(
    (t) => t.status === "PROOF_SUBMITTED",
  ).length;
  const activeNow = tasks.filter((t) => t.status === "IN_FOCUS").length;
  const overdue = tasks.filter(
    (t) =>
      t.deadline &&
      new Date(t.deadline) < new Date() &&
      t.status !== "VERIFIED" &&
      t.status !== "CLOSED",
  ).length;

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
      <AdminOverviewHeader name={name} />

      {isLoading ? (
        <StatsSkeleton />
      ) : (
        <AdminStatsRow
          totalEmployees={0}
          activeNow={activeNow}
          tasksToday={tasks.length}
          pendingProofs={pendingProofs}
          overdue={overdue}
          totalTeams={teams.length}
        />
      )}

      <div className="mt-6">
        <p
          className="text-[11px] font-medium uppercase tracking-widest mb-3"
          style={{ color: "#444" }}
        >
          Team health
        </p>
        {isLoading ? <TeamHealthSkeleton /> : <TeamHealthList teams={teams} />}
      </div>
    </div>
  );
}
