import React from "react";
import TaskCreateAdmin from "../dashboard/TaskCreateAdmin";
import CreateTaskManager from "../manager/CreateTaskManager";
import CreateTaskEmployee from "../employee/CreateTaskEmployee";
type Props = {
  role: "ADMIN" | "MANAGER" | "EMPLOYEE";
};
function DashboardCreateTask({ role }: Props) {
  return (
    <>
      {role === "ADMIN" && <TaskCreateAdmin />}
      {role === "MANAGER" && <CreateTaskManager />}
      {role === "EMPLOYEE" && <CreateTaskEmployee />}
    </>
  );
}

export default DashboardCreateTask;
