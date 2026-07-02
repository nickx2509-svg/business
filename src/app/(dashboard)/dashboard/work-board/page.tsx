import React from "react";
import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import AdminWorkBoard from "../../../../components/Admin/work-board-admin/AdminWorkBoard";
import EmployeeWorkBoardPage from "../../../../components/Employees/work-board-employee/EmployeeWorkBoardPage";
import ManagerWorkBoardPage from "../../../../components/Managers/work-board/ManagerWorkBoardPage";

async function WorkBoard() {
  const session = await auth();
  if (!session || !session.user) {
    redirect("/auth/login");
  }
  const role = session.user.role;
  return (
    <div>
      {role === "ADMIN" && <AdminWorkBoard />}
      {role === "EMPLOYEE" && <EmployeeWorkBoardPage />}
      {role === "MANAGER" && <ManagerWorkBoardPage />}
    </div>
  );
}

export default WorkBoard;
