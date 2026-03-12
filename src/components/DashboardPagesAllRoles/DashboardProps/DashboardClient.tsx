import React from "react";
import DashboardHome from "../Admin/DashboardPage";
import EmployeePage from "../Employee/EmployeePage";
import ManagerPage from "../Manager/ManagerPage";

type Props = {
  role: "ADMIN" | "MANAGER" | "EMPLOYEE";
};
function DashboardClient({ role }: Props) {
  if (!role) {
    return <p>Error</p>;
  }
  return (
    <>
      {role === "ADMIN" && <DashboardHome />}
      {role === "EMPLOYEE" && <EmployeePage />}
      {role === "MANAGER" && <ManagerPage />}
    </>
  );
}

export default DashboardClient;
