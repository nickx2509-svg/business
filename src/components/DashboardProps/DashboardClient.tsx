import React from "react";
import DashboardHome from "../dashboard/DashboardPage";
import EmployeePage from "../employee/EmployeePage";
import ManagerPage from "../manager/ManagerPage";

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
