import { InviteData } from "@/hook/useInvites";

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  PENDING: { label: "Pending", color: "#e8a020", bg: "#2a1f08" },
  ACCEPTED: { label: "Accepted", color: "#3aaa6e", bg: "#153a26" },
  EXPIRED: { label: "Expired", color: "#555", bg: "#1e1e1e" },
};

const ROLE_CONFIG: Record<string, { color: string; bg: string }> = {
  MANAGER: { color: "#e8a020", bg: "#2a1f08" },
  EMPLOYEE: { color: "#555", bg: "#242424" },
};

type Props = { invite: InviteData };

export default function PendingInviteRow({ invite }: Props) {
  const sCfg = STATUS_CONFIG[invite.status] ?? STATUS_CONFIG.PENDING;
  const rCfg = ROLE_CONFIG[invite.role] ?? ROLE_CONFIG.EMPLOYEE;

  const expiresAt = new Date(invite.expiresAt).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const isExpired = new Date(invite.expiresAt) < new Date();

  return (
    <div
      className="grid grid-cols-[1fr_100px_110px_140px] gap-3 px-4 py-3 rounded-xl items-center transition-colors"
      style={{
        background: "#242424",
        opacity: isExpired ? 0.5 : 1,
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "#272727")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "#242424")}
    >
      {/* email */}
      <p className="text-[13px] text-foreground truncate">{invite.email}</p>

      {/* role */}
      <span
        className="text-[9px] px-2 py-1 rounded-full font-medium w-fit"
        style={{ background: rCfg.bg, color: rCfg.color }}
      >
        {invite.role}
      </span>

      {/* status */}
      <span
        className="text-[9px] px-2 py-1 rounded-full font-medium w-fit"
        style={{ background: sCfg.bg, color: sCfg.color }}
      >
        {sCfg.label}
      </span>

      {/* expires */}
      <p className="text-[11px] text-muted">{expiresAt}</p>
    </div>
  );
}
