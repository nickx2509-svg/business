import React from "react";
import ManagerTeamPage from "../manager/ManagerTeamPage";
import AdminTeamPage from "../dashboard/AdminTeamPage";
type Props = {
  role: "ADMIN" | "MANAGER";
};
function DashboardTeamPage({ role }: Props) {
  return (
    <div>
      {role === "MANAGER" && <ManagerTeamPage />}
      {role === "ADMIN" && <AdminTeamPage />}
    </div>
  );
}

export default DashboardTeamPage;
