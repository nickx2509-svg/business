import { auth } from "@/auth";
import DashboardClient from "@/components/DashboardProps/DashboardClient";
import DashboardCompany from "@/components/DashboardProps/DashboardCompanyClient";
import { redirect } from "next/navigation";
import React from "react";

async function Company() {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/login");
  }
  if (!session.user.companyId) {
    redirect("/auth/onboarding");
  }

  return <DashboardCompany role={session.user.role} />;
}

export default Company;
