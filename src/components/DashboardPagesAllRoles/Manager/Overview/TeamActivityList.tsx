import { TeamMemberData } from "@/hook/useTeam";

type Props = {
  members: TeamMemberData[];
};

export default function TeamActivityList({ members }: Props) {
  return (
    <div>
      <p
        className="text-[11px] font-medium uppercase tracking-widest mb-3"
        style={{ color: "#444" }}
      >
        Team activity
      </p>

      {members.length === 0 ? (
        <div
          className="flex items-center justify-center h-28 rounded-xl"
          style={{ background: "#1e1e1e" }}
        >
          <p className="text-[13px]" style={{ color: "#444" }}>
            No members yet
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {members.map((member) => {
            const safeName = member?.name ?? "Unknown";
            const initials = safeName
              .split(" ")
              .map((n: string) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2);

            return (
              <div
                key={member._id}
                className="flex items-center gap-3 px-4 py-3 rounded-xl"
                style={{ background: "#242424" }}
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-medium shrink-0"
                  style={{ background: "#1e1640", color: "#8b7cf6" }}
                >
                  {initials}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-[13px] text-foreground truncate">
                    {safeName}
                  </p>
                  <p
                    className="text-[11px] truncate mt-0.5"
                    style={{
                      color: member.currentTask ? "#8b7cf6" : "#444",
                    }}
                  >
                    {member.currentTask ?? "No active task"}
                  </p>
                </div>

                <div
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    background: member.isActive ? "#3aaa6e" : "#333",
                  }}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
