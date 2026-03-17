"use client";

import { ReportTask } from "@/hook/useReports";

import { exportPDF } from "./exportPDF";
import { exportCSV } from "./exportCSV";

type Props = {
  role: string;
  tasks: ReportTask[];
  loading: boolean;
};

export default function ReportsHeader({ role, tasks, loading }: Props) {
  const filename = `${role.toLowerCase()}-report-${new Date().toISOString().split("T")[0]}`;

  const subtitle =
    role === "ADMIN"
      ? "Full company task report"
      : role === "MANAGER"
        ? "Your team task report"
        : "Your personal task report";

  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h1 className="text-[20px] font-medium text-foreground">Reports</h1>
        <p className="text-[13px] text-muted mt-1">{subtitle}</p>
      </div>

      {!loading && tasks.length > 0 && (
        <div className="flex gap-2">
          <button
            onClick={() => exportCSV(tasks, filename)}
            className="text-[12px] px-4 py-2 rounded-lg transition-colors"
            style={{
              background: "#153a26",
              color: "#3aaa6e",
              border: "1px solid #1f4d33",
            }}
          >
            Export CSV
          </button>
          <button
            onClick={() => exportPDF(tasks, filename)}
            className="text-[12px] px-4 py-2 rounded-lg transition-colors"
            style={{
              background: "#1e1640",
              color: "#8b7cf6",
              border: "1px solid #2d2358",
            }}
          >
            Export PDF
          </button>
        </div>
      )}
    </div>
  );
}
