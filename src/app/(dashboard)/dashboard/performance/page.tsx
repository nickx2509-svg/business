import { auth } from "@/auth";
import AdminPerformanceMain from "@/components/DashboardPagesAllRoles/Admin/performance/AdminPerformanceMain";
import EmployeePerformanceMain from "@/components/DashboardPagesAllRoles/Employee/performance/EmployeePerformanceMain";
import ManagerPerformanceMain from "@/components/DashboardPagesAllRoles/Manager/performance/ManagerPerformanceMain";
import { redirect } from "next/navigation";
import React from "react";

async function PerformancePage() {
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
      {role === "EMPLOYEE" && <EmployeePerformanceMain name={name} />}
      {role === "MANAGER" && <ManagerPerformanceMain name={name} />}
      {role === "ADMIN" && <AdminPerformanceMain name={name} />}
    </div>
  );
}

export default PerformancePage;
