// components/DashboardPagesAllRoles/shared/reports/exportPDF.ts
import { ReportTask } from "@/hook/useReports";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export function exportPDF(tasks: ReportTask[], filename: string) {
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("Task Report", 14, 20);
  doc.setFontSize(10);
  doc.setTextColor(150);
  doc.text(
    `Generated: ${new Date().toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })}`,
    14,
    28,
  );

  autoTable(doc, {
    startY: 35,
    head: [["Title", "Status", "Priority", "Assigned To", "Deadline"]],
    body: tasks.map((t) => [
      t.title,
      t.status,
      t.priority,
      t.assignedTo,
      t.deadline,
    ]),
    styles: { fontSize: 9, cellPadding: 4 },
    headStyles: { fillColor: [30, 22, 64], textColor: [139, 124, 246] },
    alternateRowStyles: { fillColor: [245, 245, 245] },
  });

  doc.save(`${filename}.pdf`);
}
