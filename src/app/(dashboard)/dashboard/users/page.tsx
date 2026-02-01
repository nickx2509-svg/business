import { auth } from "@/auth";
import DashboardUsersClient from "@/components/DashboardProps/DashboardUsersClient";
import { redirect } from "next/navigation";
import React from "react";

async function DashboardUser() {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/login");
  }
  if (!session.user.companyId) {
    redirect("/auth/onboarding");
  }
  if (session.user.role === "EMPLOYEE") {
    redirect("/dashboard");
  }
  return <DashboardUsersClient role={session.user.role} />;
}

export default DashboardUser;
