import { auth } from "@/auth";
import AdminCoachMain from "@/components/DashboardPagesAllRoles/Admin/coach/AdminCoachMain";
import EmployeeCoachMain from "@/components/DashboardPagesAllRoles/Employee/coach/EmployeeCoachMain";
import ManagerCoachMain from "@/components/DashboardPagesAllRoles/Manager/coach/ManagerCoachMain";
import { redirect } from "next/navigation";
import React from "react";

async function CoachPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/login");
  }
  const role = session.user.role;
  const name = session.user.name;
  return (
    <div>
      {role === "EMPLOYEE" && <EmployeeCoachMain name={name} />}
      {role === "MANAGER" && <ManagerCoachMain name={name} />}
      {role === "ADMIN" && <AdminCoachMain name={name} />}
    </div>
  );
}

export default CoachPage;
