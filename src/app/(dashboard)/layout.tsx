import { auth } from "@/auth";
import Sidebar from "@/components/Dashboarddd/Layout/Sidebar";
import Topbar from "@/components/Dashboarddd/Layout/Topbar";
import TaskDispatcher from "@/components/DashboardProps/TaskDispatcher";

export default async function DashboardLayout({ children }) {
  const session = await auth();
  const role = session?.user.role || "EMPLOYEE";

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Sidebar */}
      <Sidebar role={role} />

      {/* Right side */}
      <div className="flex flex-col flex-1">
        {/* Topbar */}
        <Topbar />

        {/* Main Content */}
        <main className="flex-1 p-6">{children}</main>

        <TaskDispatcher role={role} />
      </div>
    </div>
  );
}
