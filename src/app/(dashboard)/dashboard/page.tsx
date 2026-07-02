import { redirect } from "next/navigation";
import { auth } from "../../../auth";
import AdminDashboard from "../../../components/Admin/AdminDashboard";
import EmployeeDashboard from "../../../components/Employees/EmployeeDashboard";
import ManagerDashboard from "../../../components/Managers/ManagerDashboard";

const DashboardPage = async () => {
  const session = await auth();
  if (!session || !session.user) {
    redirect("/auth/login");
  }
  const role = session.user.role;
  const name = session.user.name;
  return (
    <div>
      {role === "ADMIN" && <AdminDashboard name={name} />}
      {role === "EMPLOYEE" && <EmployeeDashboard name={name} />}
      {role === "MANAGER" && <ManagerDashboard name={name} />}
    </div>
  );
};
export default DashboardPage;
