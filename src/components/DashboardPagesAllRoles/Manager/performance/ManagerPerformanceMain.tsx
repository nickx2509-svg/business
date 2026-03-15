// ManagerPerformanceMain.tsx
"use client";

import { usePerformance } from "@/hook/usePerformance";

import ScoreCard from "@/components/DashboardPagesAllRoles/Employee/performance/ScoreCard";
import StatsBreakdown from "@/components/DashboardPagesAllRoles/Employee/performance/StatsBreakdown";
import WeeklyGraph from "@/components/DashboardPagesAllRoles/Employee/performance/WeeklyGraph";
import TeamMemberScoreList from "./TeamMemberScoreList";
import PerformanceSkeleton from "../../Layout/skeletons/PerformanceSkeleton";

type Props = { name: string };

export default function ManagerPerformanceMain({ name }: Props) {
  const { data, loading, error } = usePerformance();

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-[20px] font-medium text-foreground">Performance</h1>
        <p className="text-[13px] text-muted mt-1">
          Your stats + team overview, {name}
        </p>
      </div>

      {loading && <PerformanceSkeleton />}
      {error && (
        <p className="text-[13px]" style={{ color: "#c0504f" }}>
          {error}
        </p>
      )}

      {!loading && !error && data && (
        <div className="flex flex-col gap-6">
          <ScoreCard score={data.score ?? 0} streak={data.streak ?? 0} />
          <StatsBreakdown breakdown={data.breakdown} />
          {data.weekly && <WeeklyGraph weekly={data.weekly} />}

          {data.team && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <p
                  className="text-[11px] uppercase tracking-wider"
                  style={{ color: "#555" }}
                >
                  Team scores
                </p>
                <span
                  className="text-[11px] px-2 py-1 rounded-full"
                  style={{ background: "#1e1640", color: "#8b7cf6" }}
                >
                  Team avg: {data.team.avgScore}/100
                </span>
              </div>
              <TeamMemberScoreList members={data.team.members} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
