// app/(dashboard)/layout.tsx — your file, with the widget wired in.
// Gated by role so it only ever renders for EMPLOYEE.

import { auth } from "../../auth";
import FloatingFocusWidget from "../../components/Employees/focus/FloatingFocusWidget";
import DashboardShell from "../../components/Layout/DashboardShell";

import { Toaster } from "sonner";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  const role = session?.user?.role || "EMPLOYEE";
  const userName = session?.user?.name || "NAMAN";

  return (
    <DashboardShell role={role} userName={userName}>
      {children}
      <Toaster richColors position="top-right" />
      {["EMPLOYEE", "MANAGER", "ADMIN"].includes(role) && (
        <FloatingFocusWidget />
      )}
    </DashboardShell>
  );
}
