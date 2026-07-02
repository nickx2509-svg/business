import React from "react";
import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import AdminTeamPage from "../../../../components/Admin/All-Teams/AdminTeamPage";
import ManagerTeamPage from "../../../../components/Managers/my-team/ManagerTeamPage";
import EmployeeTeam from "../../../../components/Employees/all-teams/EmployeeTeam";

async function AllTeams() {
  const session = await auth();

  const role = session.user.role;
  return (
    <div>
      {role === "ADMIN" && <AdminTeamPage />}
      {role === "MANAGER" && <ManagerTeamPage />}
      {role === "EMPLOYEE" && <EmployeeTeam />}
    </div>
  );
}

export default AllTeams;
