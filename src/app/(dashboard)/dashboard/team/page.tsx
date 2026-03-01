import { auth } from "@/auth";
import DashboardTeamPage from "@/components/DashboardProps/DashboardTeamPage";
import { redirect } from "next/navigation";

async function TeamManager() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/auth/login");
  }

  if (!session.user.companyId) {
    redirect("/auth/onboarding");
  }

  // Only allow ADMIN or MANAGER
  if (session.user.role !== "ADMIN" && session.user.role !== "MANAGER") {
    redirect("/dashboard"); // or wherever you want
  }

  const role = session.user.role;

  return <DashboardTeamPage role={role} />;
}

export default TeamManager;
