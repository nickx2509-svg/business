"use client";

import { useTask } from "@/hook/useTask";
import { useTeam } from "@/hook/useTeam";
import OverviewHeader from "./OverviewHeader";
import OverviewStatsRow from "./OverviewStatsRow";
import PendingProofList from "./PendingProofList";
import TeamActivityList from "./TeamActivityList";

type Props = { name: string };

export default function MainPageOverview({ name }: Props) {
  const {
    task: tasks,
    loading: tasksLoading,
    error: taskError,
  } = useTask("all");
  const { team, members, loading: teamLoading, error: teamError } = useTeam();

  const loading = tasksLoading || teamLoading;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted text-[13px]">Loading overview...</p>
      </div>
    );
  }

  // ← ADD THIS — shows what is actually failing
  if (teamError) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-[13px]" style={{ color: "#c0504f" }}>
          Team error: {teamError}
        </p>
      </div>
    );
  }

  if (taskError) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-[13px]" style={{ color: "#c0504f" }}>
          Tasks error: {taskError}
        </p>
      </div>
    );
  }

  const pendingProofs = tasks.filter((t) => t.status === "PROOF_SUBMITTED");

  const verifiedToday = tasks.filter((t) => {
    if (t.status !== "VERIFIED") return false;
    if (!t.updatedAt) return false;
    const updated = new Date(t.updatedAt);
    const today = new Date();
    return (
      updated.getDate() === today.getDate() &&
      updated.getMonth() === today.getMonth() &&
      updated.getFullYear() === today.getFullYear()
    );
  }).length;

  const overdue = tasks.filter(
    (t) =>
      t.deadline &&
      new Date(t.deadline) < new Date() &&
      t.status !== "VERIFIED" &&
      t.status !== "CLOSED",
  ).length;

  const activeCount = members.filter((m) => m.isActive).length;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <OverviewHeader
        name={name}
        teamName={team?.name ?? "My Team"}
        activeCount={activeCount}
      />
      <OverviewStatsRow
        memberCount={members.length}
        pendingCount={pendingProofs.length}
        verifiedToday={verifiedToday}
        overdueCount={overdue}
      />
      <div className="grid grid-cols-2 gap-5 mt-2">
        <PendingProofList tasks={pendingProofs} />
        <TeamActivityList members={members} />
      </div>
    </div>
  );
}
