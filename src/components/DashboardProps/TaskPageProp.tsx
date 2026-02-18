import React from "react";
import TaskPage from "../dashboard/TaskPage";
import EmployeeTaskPage from "../employee/EmployeeTaskPage";
import ManagerTaskPage from "../manager/ManagerTaskPage";
import TaskListPanel from "../employee/TaskListPanel";

type Props = {
  role: "ADMIN" | "MANAGER" | "EMPLOYEE";
};

const ROLE_COMPONENT_MAP = {
  ADMIN: TaskPage,
  MANAGER: ManagerTaskPage,
  EMPLOYEE: EmployeeTaskPage,
};

function TaskPageProp({ role }: Props) {
  const Component = ROLE_COMPONENT_MAP[role];
  if (!Component) {
    return <div>UnAuthorised</div>;
  }
  return <Component />;
}

export default TaskPageProp;
