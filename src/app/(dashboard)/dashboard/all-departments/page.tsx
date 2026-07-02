import React from "react";
import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import Departments from "../../../../components/Admin/Departments/Departments";

async function AllDepartments() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    redirect("/auth/login");
  }
  const role = session.user.role;
  return <div>{role === "ADMIN" && <Departments />}</div>;
}

export default AllDepartments;
