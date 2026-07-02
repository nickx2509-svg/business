import React from "react";
import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import AdminProjectPage from "../../../../components/Admin/All-Projects/AdminProjectPage";
import ManagerProjectPage from "../../../../components/Managers/my-projects/ManagerProjectPage";

async function ProjectsPage() {
  const session = await auth();

  const role = session.user.role;
  return (
    <div>
      {role === "ADMIN" && <AdminProjectPage />}
      {role === "MANAGER" && <ManagerProjectPage />}
    </div>
  );
}

export default ProjectsPage;
