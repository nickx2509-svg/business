// components/layout/NotificationItem.tsx
import { NotificationData } from "@/hook/useNotifications";

const TYPE_CONFIG: Record<
  string,
  { color: string; bg: string; label: string }
> = {
  TASK_CREATED: { color: "#8b7cf6", bg: "#1e1640", label: "New task" },
  TASK_VERIFIED: { color: "#3aaa6e", bg: "#153a26", label: "Verified" },
  TASK_REJECTED: { color: "#c0504f", bg: "#301414", label: "Rejected" },
  TASK_PROOF_ADDED: {
    color: "#e8a020",
    bg: "#2a1f08",
    label: "Proof submitted",
  },
  TASK_STARTED: { color: "#8b7cf6", bg: "#1e1640", label: "Focus started" },
  TASK_COMMITTED: { color: "#888", bg: "#242424", label: "Committed" },
};

type Props = { notification: NotificationData };

export default function NotificationItem({ notification: n }: Props) {
  const cfg = TYPE_CONFIG[n.type] ?? {
    color: "#555",
    bg: "#1e1e1e",
    label: n.type,
  };

  const time = new Date(n.createdAt).toLocaleString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    day: "numeric",
    month: "short",
  });

  return (
    <div
      className="flex items-start gap-3 px-3 py-3 transition-colors"
      style={{ background: n.isRead ? "transparent" : "#1e1e1e" }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "#242424")}
      onMouseLeave={(e) =>
        (e.currentTarget.style.background = n.isRead
          ? "transparent"
          : "#1e1e1e")
      }
    >
      {/* dot */}
      <div
        className="w-2 h-2 rounded-full shrink-0 mt-1.5"
        style={{ background: cfg.color }}
      />

      <div className="flex-1 min-w-0">
        {/* badge + task */}
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="text-[9px] px-2 py-0.5 rounded-full font-medium shrink-0"
            style={{ background: cfg.bg, color: cfg.color }}
          >
            {cfg.label}
          </span>
          <p className="text-[12px] text-foreground truncate">{n.taskTitle}</p>
        </div>

        {/* who + when */}
        <p className="text-[11px] text-muted mt-0.5">
          {n.userName} · {time}
        </p>
      </div>
    </div>
  );
}
