import React from "react";
import TaskPage from "../dashboard/TaskPage";
import EmployeeTaskPage from "../employee/EmployeeTaskPage";
import ManagerTaskPage from "../manager/ManagerTaskPage";
type Props = {
  role: "ADMIN" | "MANAGER" | "EMPLOYEE";
};
function TaskPageProp({ role }: Props) {
  return (
    <>
      {role === "ADMIN" && <TaskPage />}
      {role === "EMPLOYEE" && <EmployeeTaskPage />}
      {role === "MANAGER" && <ManagerTaskPage />}
    </>
  );
}

export default TaskPageProp;
