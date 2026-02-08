import { auth } from "@/auth";
import DashboardTaskProps from "@/components/DashboardProps/DashboardTaskProps";
import { redirect } from "next/navigation";
import React from "react";

async function Task() {
  const session = await auth();
  if (!session?.user.id) {
    redirect("/auth/login");
  }
  if (!session.user.companyId) {
    redirect("/auth/onboarding");
  }
  const role = session.user.role;
  return <DashboardTaskProps role={role} />;
}

export default Task;
