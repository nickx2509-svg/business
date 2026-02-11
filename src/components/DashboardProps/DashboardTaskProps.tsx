import React from "react";

import EmployeeTaskPage from "../employee/EmployeeTaskPage";
import ManagerTaskPage from "../manager/ManagerTaskPage";
import TaskPage from "../dashboard/TaskPage";

type Props = {
  role: "ADMIN" | "MANAGER" | "EMPLOYEE";
};
function DashboardTaskProps({ role }: Props) {
  if (!role) {
    return <p>Error role is not found</p>;
  }
  return (
    <>
      {role === "ADMIN" && <TaskPage />}
      {role === "EMPLOYEE" && <EmployeeTaskPage />}
      {role === "MANAGER" && <ManagerTaskPage />}
    </>
  );
}

export default DashboardTaskProps;
