import { auth } from "@/auth";
import Sidebar from "@/components/dashboard/Sidebar";
import TaskDispatcher from "@/components/DashboardProps/TaskDispatcher";
import ThemeToggle from "@/components/ThemeToggle";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const role = session?.user.role;

  return (
    <div className="min-h-screen flex bg-gray-100 dark:bg-black text-gray-900 dark:text-gray-100">
      {/* Sidebar */}
      <Sidebar role={role} />

      {/* Right Side */}
      <div className="flex-1 flex flex-col">
        {/* Topbar */}

        <ThemeToggle />

        {/* Page Content */}
        <main className="flex-1 p-6">{children}</main>
      </div>

      <TaskDispatcher role={role} />
    </div>
  );
}
