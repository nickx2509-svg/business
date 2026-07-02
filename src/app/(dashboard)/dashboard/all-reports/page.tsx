import React from "react";
import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import AdminReportPage from "../../../../components/Admin/Reports/AdminReportPage";

async function ReportsPage() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    redirect("/auth/login");
  }
  const role = session.user.role;
  return <div>{role === "ADMIN" && <AdminReportPage />}</div>;
}

export default ReportsPage;
