"use client";

import { TeamMemberData } from "@/hook/useTeam";
import TeamMemberRow from "./TeamMemberRow";

type Props = {
  members: TeamMemberData[];
};

export default function TeamMemberList({ members }: Props) {
  if (members.length === 0) {
    return (
      <div
        className="flex items-center justify-center h-36 rounded-xl"
        style={{ background: "#1e1e1e" }}
      >
        <p className="text-[13px]" style={{ color: "#444" }}>
          No members in your team yet
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {/* table head */}
      <div
        className="grid grid-cols-[1fr_180px_110px] gap-3 px-4 pb-2 text-[10px] uppercase tracking-widest"
        style={{ color: "#3a3a3a" }}
      >
        <span>Member</span>
        <span>Current Task</span>
        <span>Active Tasks</span>
      </div>

      {members.map((member) => (
        <TeamMemberRow key={member._id} member={member} />
      ))}
    </div>
  );
}
