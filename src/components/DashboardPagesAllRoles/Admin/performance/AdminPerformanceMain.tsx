// AdminPerformanceMain.tsx
"use client";

import { usePerformance } from "@/hook/usePerformance";

import TeamMemberScoreList from "@/components/DashboardPagesAllRoles/Manager/performance/TeamMemberScoreList";
import PerformanceSkeleton from "../../Layout/skeletons/PerformanceSkeleton";

type Props = { name: string };

export default function AdminPerformanceMain({ name }: Props) {
  const { data, loading, error } = usePerformance();

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-[20px] font-medium text-foreground">Performance</h1>
        <p className="text-[13px] text-muted mt-1">
          Company wide stats, {name}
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
          {/* company score */}
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-xl p-6" style={{ background: "#242424" }}>
              <p
                className="text-[11px] uppercase tracking-wider mb-2"
                style={{ color: "#555" }}
              >
                Company Score
              </p>
              <p
                className="text-[40px] font-medium"
                style={{
                  color:
                    (data.companyScore ?? 0) >= 80
                      ? "#3aaa6e"
                      : (data.companyScore ?? 0) >= 50
                        ? "#e8a020"
                        : "#c0504f",
                }}
              >
                {data.companyScore ?? 0}
                <span className="text-[18px] ml-1" style={{ color: "#555" }}>
                  /100
                </span>
              </p>
            </div>
            <div className="rounded-xl p-6" style={{ background: "#242424" }}>
              <p
                className="text-[11px] uppercase tracking-wider mb-2"
                style={{ color: "#555" }}
              >
                Total Verified
              </p>
              <p
                className="text-[40px] font-medium"
                style={{ color: "#3aaa6e" }}
              >
                {data.breakdown.totalVerified ?? 0}
              </p>
            </div>
            <div className="rounded-xl p-6" style={{ background: "#242424" }}>
              <p
                className="text-[11px] uppercase tracking-wider mb-2"
                style={{ color: "#555" }}
              >
                Total Overdue
              </p>
              <p
                className="text-[40px] font-medium"
                style={{ color: "#c0504f" }}
              >
                {data.breakdown.totalOverdue ?? 0}
              </p>
            </div>
          </div>

          {/* top performer */}
          {data.topPerformer && (
            <div
              className="flex items-center gap-4 px-5 py-4 rounded-xl"
              style={{ background: "#153a26", border: "1px solid #1f4d33" }}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-medium shrink-0"
                style={{ background: "#1e1640", color: "#8b7cf6" }}
              >
                {(data.topPerformer.name ?? "?")
                  .split(" ")
                  .map((n: string) => n[0])
                  .join("")
                  .toUpperCase()
                  .slice(0, 2)}
              </div>
              <div>
                <p
                  className="text-[13px] font-medium"
                  style={{ color: "#3aaa6e" }}
                >
                  Top performer — {data.topPerformer.name}
                </p>
                <p className="text-[11px]" style={{ color: "#2a6040" }}>
                  Score {data.topPerformer.score}/100 ·{" "}
                  {data.topPerformer.verified} tasks verified
                </p>
              </div>
              <p
                className="text-[28px] font-medium ml-auto"
                style={{ color: "#3aaa6e" }}
              >
                {data.topPerformer.score}
              </p>
            </div>
          )}

          {/* all members */}
          <div>
            <p
              className="text-[11px] uppercase tracking-wider mb-3"
              style={{ color: "#555" }}
            >
              All members — ranked by score
            </p>
            <TeamMemberScoreList members={data.members ?? []} />
          </div>
        </div>
      )}
    </div>
  );
}
