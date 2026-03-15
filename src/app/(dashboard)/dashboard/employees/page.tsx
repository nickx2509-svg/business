import { auth } from "@/auth";
import AdminEmployeesMain from "@/components/DashboardPagesAllRoles/Admin/Employees/AdminEmployeesMain";
import { redirect } from "next/navigation";
import React from "react";

async function Employees() {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/login");
  }
  if (!session?.user?.companyId) {
    redirect("/auth/onboarding");
  }
  const role = session.user.role;
  const name = session.user.name;
  if (role !== "ADMIN") {
    redirect("/dashboard");
  }
  return <div>{role === "ADMIN" && <AdminEmployeesMain name={name} />}</div>;
}

export default Employees;
