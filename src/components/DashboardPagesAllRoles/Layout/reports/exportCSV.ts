import { ReportTask } from "@/hook/useReports";

export function exportCSV(tasks: ReportTask[], filename: string) {
  const headers = [
    "Title",
    "Status",
    "Priority",
    "Assigned To",
    "Created By",
    "Deadline",
    "Created At",
    "Proof Required",
  ];

  const rows = tasks.map((t) => [
    `"${t.title}"`,
    t.status,
    t.priority,
    t.assignedTo,
    t.createdBy,
    t.deadline,
    t.createdAt,
    t.proofRequired,
  ]);

  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
