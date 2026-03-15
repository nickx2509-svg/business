import { InviteData } from "@/hook/useInvites";
import PendingInviteRow from "./PendingInviteRow";

type Props = {
  pending: InviteData[];
  accepted: InviteData[];
  expired: InviteData[];
};

const STATUS_LABEL: Record<string, { label: string; color: string }> = {
  PENDING: { label: "Pending", color: "#e8a020" },
  ACCEPTED: { label: "Accepted", color: "#3aaa6e" },
  EXPIRED: { label: "Expired", color: "#555" },
};

export default function PendingInviteList({
  pending,
  accepted,
  expired,
}: Props) {
  const all = [...pending, ...accepted, ...expired];

  if (all.length === 0) {
    return (
      <div
        className="flex items-center justify-center h-28 rounded-xl"
        style={{ background: "#1e1e1e" }}
      >
        <p className="text-[13px]" style={{ color: "#444" }}>
          No invites sent yet
        </p>
      </div>
    );
  }

  return (
    <div>
      <p
        className="text-[11px] font-medium uppercase tracking-widest mb-3"
        style={{ color: "#444" }}
      >
        All invites · {all.length}
      </p>

      <div className="flex flex-col gap-1.5">
        {/* head */}
        <div
          className="grid grid-cols-[1fr_100px_110px_140px] gap-3 px-4 pb-2 text-[10px] uppercase tracking-widest"
          style={{ color: "#3a3a3a" }}
        >
          <span>Email</span>
          <span>Role</span>
          <span>Status</span>
          <span>Expires</span>
        </div>

        {all.map((invite) => (
          <PendingInviteRow key={invite._id} invite={invite} />
        ))}
      </div>
    </div>
  );
}
