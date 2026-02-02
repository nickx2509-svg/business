import React from "react";
import TaskPage from "../dashboard/TaskPage";
import ManagerTaskPage from "../manager/ManagerTaskPage";
import EmployeeTaskPage from "../employee/EmployeeTaskPage";
type Props = {
  role: "EMPLOYEE" | "MANAGER" | "ADMIN";
};
function DashboardTaskClient({ role }: Props) {
  if (!role) {
    return <p>Error</p>;
  }
  return (
    <>
      {role === "ADMIN" && <TaskPage />}
      {role === "MANAGER" && <ManagerTaskPage />}
      {role === "EMPLOYEE" && <EmployeeTaskPage />}
    </>
  );
}

export default DashboardTaskClient;
