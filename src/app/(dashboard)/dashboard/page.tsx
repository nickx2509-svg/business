import { auth } from "@/auth";
import MainPageOverview from "@/components/DashboardPagesAllRoles/Manager/Overview/MainPageOverview";
import { redirect } from "next/navigation";
import React from "react";

async function Dashboard() {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth.login");
  }
  if (!session?.user.companyId) {
    redirect("/auth/onboarding");
  }
  const role = session?.user.role;
  const name = session?.user.name;
  return <div>{role === "MANAGER" && <MainPageOverview name={name} />}</div>;
}

export default Dashboard;
