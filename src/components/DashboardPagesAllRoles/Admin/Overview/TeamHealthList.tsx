import { TeamHealthData } from "@/hook/useAdminOverview";
import TeamHealthRow from "./TeamHealthRow";

type Props = { teams: TeamHealthData[] };

export default function TeamHealthList({ teams }: Props) {
  if (teams.length === 0) {
    return (
      <div
        className="flex items-center justify-center h-28 rounded-xl"
        style={{ background: "#1e1e1e" }}
      >
        <p className="text-[13px]" style={{ color: "#444" }}>
          No teams created yet
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div
        className="grid grid-cols-[1fr_130px_100px_110px] gap-3 px-4 pb-2 text-[10px] uppercase tracking-widest"
        style={{ color: "#3a3a3a" }}
      >
        <span>Team</span>
        <span>Manager</span>
        <span>Members</span>
        <span>Active Tasks</span>
      </div>
      {teams.map((team) => (
        <TeamHealthRow key={team._id} team={team} />
      ))}
    </div>
  );
}
