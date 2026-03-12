import { auth } from "@/auth";
import DashboardClient from "@/components/DashboardPagesAllRoles/DashboardProps/DashboardClient";
import { redirect } from "next/navigation";
import React from "react";

async function Dashboard() {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/login");
  }
  if (!session.user.companyId) {
    redirect("/auth/onboarding");
  }
  const role = session.user.role;

  return <DashboardClient role={role} />;
}

export default Dashboard;
