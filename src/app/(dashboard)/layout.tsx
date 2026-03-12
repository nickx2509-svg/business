import { auth } from "@/auth";
import Sidebar from "@/components/DashboardPagesAllRoles/Layout/Sidebar";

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

        {/* Main Content */}
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
