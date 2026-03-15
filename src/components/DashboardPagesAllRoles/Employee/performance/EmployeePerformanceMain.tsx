"use client";

import { usePerformance } from "@/hook/usePerformance";

import ScoreCard from "./ScoreCard";
import WeeklyGraph from "./WeeklyGraph";
import StatsBreakdown from "./StatsBreakdown";
import PerformanceSkeleton from "../../Layout/skeletons/PerformanceSkeleton";

type Props = { name: string };

export default function EmployeePerformanceMain({ name }: Props) {
  const { data, loading, error } = usePerformance();

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-[20px] font-medium text-foreground">Performance</h1>
        <p className="text-[13px] text-muted mt-1">
          Your personal work stats, {name}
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
        </div>
      )}
    </div>
  );
}
