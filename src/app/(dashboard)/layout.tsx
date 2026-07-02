import { auth } from "../../auth";
import DashboardShell from "../../components/Layout/DashboardShell";
import { Toaster } from "sonner";

export default async function DashboardLayout({ children }) {
  const session = await auth();

  const role = session?.user?.role || "EMPLOYEE";
  const userName = session?.user?.name || "NAMAN";

  return (
    <DashboardShell role={role} userName={userName}>
      {children}
      <Toaster richColors position="top-right" />
    </DashboardShell>
  );
}
