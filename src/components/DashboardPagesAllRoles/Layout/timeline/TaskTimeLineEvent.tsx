type Props = {
  event: {
    _id: string;
    type: string;
    message: string;
    createdAt: string;
    userId: { name: string } | null;
  };
  isLast: boolean;
};

const EVENT_CONFIG: Record<string, { color: string; bg: string }> = {
  TASK_CREATED: { color: "#8b7cf6", bg: "#1e1640" },
  TASK_COMMITTED: { color: "#888", bg: "#242424" },
  TASK_STARTED: { color: "#8b7cf6", bg: "#1e1640" },
  TASK_STOPPED: { color: "#555", bg: "#1e1e1e" },
  TASK_PROOF_ADDED: { color: "#e8a020", bg: "#2a1f08" },
  TASK_VERIFIED: { color: "#3aaa6e", bg: "#153a26" },
  TASK_REJECTED: { color: "#c0504f", bg: "#301414" },
  TASK_BLOCKED: { color: "#c0504f", bg: "#301414" },
  TASK_CLOSED: { color: "#555", bg: "#1e1e1e" },
};

const LABEL: Record<string, string> = {
  TASK_CREATED: "Created",
  TASK_COMMITTED: "Committed",
  TASK_STARTED: "Focus started",
  TASK_STOPPED: "Focus stopped",
  TASK_PROOF_ADDED: "Proof submitted",
  TASK_VERIFIED: "Verified",
  TASK_REJECTED: "Rejected",
  TASK_BLOCKED: "Blocked",
  TASK_CLOSED: "Closed",
};

export default function TaskTimelineEvent({ event, isLast }: Props) {
  const cfg = EVENT_CONFIG[event.type] ?? { color: "#555", bg: "#1e1e1e" };
  const label = LABEL[event.type] ?? event.type;

  const time = new Date(event.createdAt).toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <div className="flex gap-3">
      {/* dot + line */}
      <div className="flex flex-col items-center shrink-0">
        <div
          className="w-2 h-2 rounded-full mt-1 shrink-0"
          style={{ background: cfg.color }}
        />
        {!isLast && (
          <div
            className="w-px flex-1 mt-1"
            style={{ background: "#2e2e2e", minHeight: "16px" }}
          />
        )}
      </div>

      {/* content */}
      <div className="flex-1 pb-4 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="text-[9px] px-2 py-0.5 rounded-full font-medium"
            style={{ background: cfg.bg, color: cfg.color }}
          >
            {label}
          </span>
          <span className="text-[10px]" style={{ color: "#555" }}>
            {event.userId?.name ?? "System"}
          </span>
        </div>
        <p className="text-[11px] mt-1" style={{ color: "#555" }}>
          {time}
        </p>
      </div>
    </div>
  );
}
