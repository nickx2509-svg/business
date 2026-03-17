import { auth } from "@/auth";
import ReportsMain from "@/components/DashboardPagesAllRoles/Layout/reports/ReportsMain";
import { redirect } from "next/navigation";
import React from "react";

async function ReportsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("auth/login");
  }
  const role = session.user.role;
  const name = session.user.name;
  return <ReportsMain name={name} role={role} />;
}

export default ReportsPage;
