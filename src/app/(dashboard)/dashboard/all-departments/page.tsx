import React from "react";
import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import Departments from "../../../../components/Admin/Departments/Departments";
import MyDepartment from "../../../../components/Employees/my-department/MyDepartment";
import DepartmentPage from "../../../../components/Managers/my-department/DepartmentPage";

async function AllDepartments() {
  const session = await auth();
  if (!session.user.id) {
    redirect("/auth/login");
  }
  const role = session.user.role;
  return (
    <div>
      {role === "ADMIN" && <Departments />}
      {role === "EMPLOYEE" && <MyDepartment />}
      {role === "MANAGER" && <DepartmentPage />}
    </div>
  );
}

export default AllDepartments;
