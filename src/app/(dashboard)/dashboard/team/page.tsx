import { auth } from "@/auth";
import MainTeamPage from "@/components/DashboardPagesAllRoles/Manager/teams/MainTeamPage";
import { redirect } from "next/navigation";
import React from "react";

async function TeamPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/login");
  }
  if (!session?.user?.companyId) {
    redirect("/auth/onboarding");
  }
  const role = session.user.role;
  const name = session.user.name || "User";
  return <div>{role === "MANAGER" && <MainTeamPage name={name} />}</div>;
}

export default TeamPage;
