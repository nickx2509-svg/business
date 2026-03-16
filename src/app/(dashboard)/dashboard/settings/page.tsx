import { auth } from "@/auth";
import SettingsMain from "@/components/DashboardPagesAllRoles/Layout/settings/SettingsMain";
import { redirect } from "next/navigation";
import React from "react";

async function SettingPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/login");
  }
  if (!session.user.companyId) {
    redirect("/auth/onboarding");
  }

  return (
    <div>
      <SettingsMain name={session.user.name} role={session.user.role} />
    </div>
  );
}

export default SettingPage;
