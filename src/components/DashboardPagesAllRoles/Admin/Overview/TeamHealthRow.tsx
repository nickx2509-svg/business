"use client";

import { TeamHealthData } from "@/hook/useAdminOverview";

type Props = { team: TeamHealthData };

export default function TeamHealthRow({ team }: Props) {
  return (
    <div
      className="grid grid-cols-[1fr_130px_100px_110px] gap-3 px-4 py-3 rounded-xl items-center transition-colors duration-150"
      style={{ background: "#242424" }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "#272727")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "#242424")}
    >
      {/* team name */}
      <div>
        <p className="text-[13px] text-foreground font-medium">{team.name}</p>
        {team.pendingProofs > 0 && (
          <p className="text-[10px] mt-0.5" style={{ color: "#e8a020" }}>
            {team.pendingProofs} proof{team.pendingProofs !== 1 ? "s" : ""}{" "}
            waiting
          </p>
        )}
      </div>

      {/* manager */}
      <p className="text-[12px] text-muted truncate">{team.managerName}</p>

      {/* member count */}
      <p className="text-[12px] text-muted">{team.memberCount} members</p>

      {/* active tasks */}
      <div>
        <span
          className="text-[11px] px-2 py-1 rounded-full"
          style={{
            background: team.activeTasks > 0 ? "#1e1640" : "#1e1e1e",
            color: team.activeTasks > 0 ? "#8b7cf6" : "#444",
          }}
        >
          {team.activeTasks} active
        </span>
      </div>
    </div>
  );
}
