import { auth } from "@/auth";
import Sidebar from "@/components/dashboard/Sidebar";
import TaskDispatcher from "@/components/DashboardProps/TaskDispatcher";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
  modal: React.ReactNode; // ← CRITICAL: Must have this type!
}) {
  const session = await auth();
  const role = session?.user.role;
  return (
    <div className="flex min-h-screen bg-black text-white relative">
      <Sidebar />
      <main className="flex-1 p-6 relative">{children}</main>
      <TaskDispatcher role={role} />
    </div>
  );
}
