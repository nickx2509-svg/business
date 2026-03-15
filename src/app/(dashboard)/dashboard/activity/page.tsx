import { auth } from "@/auth";
import AdminActivityMain from "@/components/DashboardPagesAllRoles/Admin/activity/AdminActivityMain";
import EmployeeActivityMain from "@/components/DashboardPagesAllRoles/Employee/activity/EmployeeActivityMain";
import ManagerActivityMain from "@/components/DashboardPagesAllRoles/Manager/activity/ManagerActivityMain";
import { redirect } from "next/navigation";
import React from "react";

async function ActivityPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/login");
  }
  if (!session?.user.companyId) {
    redirect("/auth/onboarding");
  }
  const role = session.user.role;
  const name = session.user.name;
  return (
    <div>
      {role === "EMPLOYEE" && <EmployeeActivityMain name={name} />}
      {role === "MANAGER" && <ManagerActivityMain name={name} />}
      {role === "ADMIN" && <AdminActivityMain name={name} />}
    </div>
  );
}

export default ActivityPage;
