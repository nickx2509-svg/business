import React from "react";
import UserTable from "../dashboard/UserTable";
import ManagerUserPage from "../manager/ManagerUserPage";
type Props = {
  role: "MANAGER" | "ADMIN";
};
function DashboardUsersClient({ role }: Props) {
  if (!role) {
    return <p>Error</p>;
  }
  return (
    <>
      {role === "ADMIN" && <UserTable />}
      {role === "MANAGER" && <ManagerUserPage />}
    </>
  );
}

export default DashboardUsersClient;
