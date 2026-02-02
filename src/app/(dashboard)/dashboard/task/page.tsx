import { auth } from "@/auth";
import DashboardTaskClient from "@/components/DashboardProps/DashboardTaskClient";
import { redirect } from "next/navigation";
import React from "react";

async function Task() {
  const session = await auth();
  if (!session || !session.user) {
    redirect("/auth/login");
  }
  if (!session.user.companyId) {
    redirect("/auth/onboarding");
  }

  return <DashboardTaskClient role={session.user.role} />;
}

export default Task;
