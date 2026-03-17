import { auth } from "@/auth";
import Header from "@/components/DashboardPagesAllRoles/Layout/Header";
import Sidebar from "@/components/DashboardPagesAllRoles/Layout/Sidebar";
import NotificationProvider from "@/components/notifications/providers/NotificationProvider";

export default async function DashboardLayout({ children }) {
  const session = await auth();
  const role = session?.user.role || "EMPLOYEE";

  return (
    <NotificationProvider>
      <div className="flex min-h-screen bg-background text-foreground overflow-hidden">
        {/* Sidebar */}
        <Sidebar role={role} />

        {/* Right side */}
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <Header />

          {/* Main Content */}
          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    </NotificationProvider>
  );
}
