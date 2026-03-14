"use client";

import { useTeam } from "@/hook/useTeam";
import TeamHeader from "./TeamHeader";
import TeamMemberList from "./TeamMemberList";

type Props = { name: string };

export default function MainTeamPage({ name }: Props) {
  const { team, members, loading, error } = useTeam();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted text-[13px]">Loading your team...</p>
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

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <TeamHeader
        name={name}
        teamName={team?.name ?? "My Team"}
        memberCount={members.length}
        activeCount={members.filter((m) => m.isActive).length}
      />
      <TeamMemberList members={members} />
    </div>
  );
}
