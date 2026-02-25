import { auth } from "@/auth";
import Sidebar from "@/components/dashboard/Sidebar";
import TaskDispatcher from "@/components/DashboardProps/TaskDispatcher";
import ThemeToggle from "@/components/ThemeToggle";

// DashboardLayout.tsx
export default async function DashboardLayout({ children }) {
  const session = await auth();
  const role = session?.user.role;

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar role={role || "EMPLOYEE"} />

      {/* Main Container: pl-64 is the ONLY margin from the left */}
      <div className="flex-1 flex flex-col  transition-all duration-300">
        <header className="h-16 flex items-center justify-end px-8 border-b border-border/40 sticky top-0 z-20 bg-background/50 backdrop-blur-md">
          <ThemeToggle />
        </header>

        {/* Removed all padding/margins here so children start at the edge */}
        <main className="flex-1">{children}</main>

        <TaskDispatcher role={role} />
      </div>
    </div>
  );
}
