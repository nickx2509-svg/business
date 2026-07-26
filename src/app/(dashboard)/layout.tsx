// app/(dashboard)/layout.tsx
//
// Mounts both floating panels:
//   FloatingFocusWidget  → bottom-right (z-index 9999)  — "what am I working on?"
//   ActionCenter         → bottom-right (z-index 9998)  — "what should I do next?"
//
// They each remember their own position in localStorage so they never clash.
// The Action Center defaults to bottom: 80px so it sits above the Focus pill
// when both are collapsed at the same time.

import { auth } from "../../auth";
import { Toaster } from "sonner";
import DashboardShell from "../../components/Layout/DashboardShell";
import FloatingFocusWidget from "../../components/Employees/focus/FloatingFocusWidget";
import type { UserRole } from "../../types/actionCenter";
import ActionCenter from "../../components/Employees/focus/ActionCenter";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  const role = (session?.user?.role as UserRole) ?? "EMPLOYEE";
  const userName = session?.user?.name ?? "User";

  return (
    <DashboardShell role={role} userName={userName}>
      {children}

      <Toaster richColors position="top-right" />

      {/* Existing Focus panel — "what am I working on right now?" */}
      {(["EMPLOYEE", "MANAGER", "ADMIN"] as UserRole[]).includes(role) && (
        <FloatingFocusWidget />
      )}

      {/* New Action Center — "what should I do next?" */}
      {(["EMPLOYEE", "MANAGER", "ADMIN"] as UserRole[]).includes(role) && (
        <ActionCenter role={role} />
      )}
    </DashboardShell>
  );
}
