import { auth } from "@/auth";
import AdminMainTasksPage from "@/components/DashboardPagesAllRoles/Admin/Tasks/AdminMainTasksPage";
import MainTasksPage from "@/components/DashboardPagesAllRoles/Employee/tasks/MainTasksPage";
import { redirect } from "next/navigation";
import React from "react";

async function Tasks() {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/login");
  }
  if (!session?.user?.companyId) {
    redirect("/auth/onboarding");
  }
  const role = session.user.role;

  const name = session.user.name || "User";

  return (
    <div>
      {role === "EMPLOYEE" && <MainTasksPage name={name} />}
      {role === "MANAGER" && <MainTasksPage name={name} />}
      {role === "ADMIN" && <AdminMainTasksPage name={name} />}
    </div>
  );
}

export default Tasks;
