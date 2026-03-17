// components/DashboardPagesAllRoles/shared/reports/ReportsTableRow.tsx
import { ReportTask } from "@/hook/useReports";

const STATUS_CONFIG: Record<string, { color: string; bg: string }> = {
  QUEUED: { color: "#555", bg: "#242424" },
  COMMITTED: { color: "#888", bg: "#242424" },
  IN_FOCUS: { color: "#8b7cf6", bg: "#1e1640" },
  PROOF_SUBMITTED: { color: "#e8a020", bg: "#2a1f08" },
  VERIFIED: { color: "#3aaa6e", bg: "#153a26" },
  REJECTED: { color: "#c0504f", bg: "#301414" },
  CLOSED: { color: "#444", bg: "#1a1a1a" },
};

const PRIORITY_COLOR: Record<string, string> = {
  HIGH: "#c0504f",
  MEDIUM: "#888",
  LOW: "#3aaa6e",
  URGENT: "#e8a020",
};

type Props = {
  task: ReportTask;
  colClass: string;
  showAssignee: boolean;
};

export default function ReportsTableRow({
  task,
  colClass,
  showAssignee,
}: Props) {
  const cfg = STATUS_CONFIG[task.status] ?? STATUS_CONFIG.QUEUED;

  return (
    <div
      className={`grid ${colClass} gap-3 px-4 py-3 rounded-xl items-center transition-colors`}
      style={{ background: "#242424" }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "#272727")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "#242424")}
    >
      <p className="text-[13px] text-foreground truncate">{task.title}</p>

      <span
        className="text-[9px] px-2 py-1 rounded-full font-medium w-fit"
        style={{ background: cfg.bg, color: cfg.color }}
      >
        {task.status.replace("_", " ")}
      </span>

      <p
        className="text-[11px]"
        style={{ color: PRIORITY_COLOR[task.priority] ?? "#888" }}
      >
        {task.priority}
      </p>

      {showAssignee && (
        <p className="text-[12px] text-muted truncate">{task.assignedTo}</p>
      )}

      <p className="text-[11px] text-muted">{task.deadline}</p>
      <p className="text-[11px] text-muted">{task.createdAt}</p>
    </div>
  );
}
