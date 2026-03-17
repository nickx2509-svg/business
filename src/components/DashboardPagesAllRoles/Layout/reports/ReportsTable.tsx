// components/DashboardPagesAllRoles/shared/reports/ReportsTable.tsx
"use client";

import { ReportTask } from "@/hook/useReports";
import ReportsTableRow from "./ReportsTableRow";

type Props = {
  tasks: ReportTask[];
  showAssignee: boolean;
};

export default function ReportsTable({ tasks, showAssignee }: Props) {
  const colClass = showAssignee
    ? "grid-cols-[1fr_130px_80px_120px_100px_100px]"
    : "grid-cols-[1fr_130px_80px_100px_100px]";

  if (tasks.length === 0) {
    return (
      <div
        className="flex items-center justify-center h-36 rounded-xl"
        style={{ background: "#1e1e1e" }}
      >
        <p className="text-[13px]" style={{ color: "#444" }}>
          No tasks found
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      {/* head */}
      <div
        className={`grid ${colClass} gap-3 px-4 pb-2 text-[10px] uppercase tracking-widest`}
        style={{ color: "#3a3a3a" }}
      >
        <span>Task</span>
        <span>Status</span>
        <span>Priority</span>
        {showAssignee && <span>Assigned To</span>}
        <span>Deadline</span>
        <span>Created</span>
      </div>

      {tasks.map((task) => (
        <ReportsTableRow
          key={task._id}
          task={task}
          colClass={colClass}
          showAssignee={showAssignee}
        />
      ))}
    </div>
  );
}
