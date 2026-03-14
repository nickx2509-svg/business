"use client";

import { TeamMemberData } from "@/hook/useTeam";

type Props = {
  member: TeamMemberData;
};

export default function TeamMemberRow({ member }: Props) {
  const safeName = member?.name ?? "Unknown";

  const initials = safeName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div
      className="grid grid-cols-[1fr_180px_110px] gap-3 px-4 py-3 rounded-xl items-center transition-colors duration-150 cursor-default"
      style={{ background: "#242424" }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "#272727")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "#242424")}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-medium shrink-0"
          style={{ background: "#1e1640", color: "#8b7cf6" }}
        >
          {initials}
        </div>

        <div className="min-w-0">
          <p className="text-[13px] text-foreground truncate">{safeName}</p>
          <p className="text-[11px] text-muted truncate">
            {member?.email ?? ""}
          </p>
        </div>

        {member?.isActive && (
          <div
            className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-medium shrink-0"
            style={{ background: "#153a26", color: "#3aaa6e" }}
          >
            <div
              className="w-1 h-1 rounded-full"
              style={{ background: "#3aaa6e" }}
            />
            Active
          </div>
        )}
      </div>

      <p
        className="text-[12px] truncate"
        style={{ color: member?.currentTask ? "#8b7cf6" : "#3a3a3a" }}
      >
        {member?.currentTask ?? "—"}
      </p>

      <div>
        <span
          className="text-[11px] px-2 py-1 rounded-full"
          style={{
            background: (member?.activeTasks ?? 0) > 0 ? "#1e1640" : "#1e1e1e",
            color: (member?.activeTasks ?? 0) > 0 ? "#8b7cf6" : "#444",
          }}
        >
          {member?.activeTasks ?? 0} task
          {(member?.activeTasks ?? 0) !== 1 ? "s" : ""}
        </span>
      </div>
    </div>
  );
}
