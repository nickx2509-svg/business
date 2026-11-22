import { redirect } from "next/navigation";
import { Toaster } from "sonner";
import connectDB from "../../../lib/db";
import { auth } from "../../../lib/auth/session"; // the NEW auth, not ../../../auth
import Company from "../../../model/company.model";
import type { UserRole } from "../../../types/actionCenter";
import AppShell from "../../../components/Layout/AppShell";

export default async function WorkspaceLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ workspace: string }>;
}) {
  const { workspace } = await params;

  const session = await auth();
  if (!session?.user) redirect("/auth/login");
  if (!session.user.companyId) redirect("/auth/onboarding");

  await connectDB();
  const company = await Company.findById(session.user.companyId)
    .select("name slug plan")
    .lean<{ name: string; slug: string; plan?: string }>();
  if (!company) redirect("/auth/onboarding");

  if (!company.slug) {
    return (
      <div className="p-8 text-sm text-fg-secondary">
        This workspace has no address yet. Add a slug to the company in the database.
      </div>
    );
  }

  // The URL must match the user's own company. Otherwise send them to their own.
  if (company.slug !== workspace) redirect(`/${company.slug}`);

  const role = (session.user.role as UserRole) ?? "EMPLOYEE";

  return (
    <>
      <AppShell
        slug={company.slug}
        companyName={company.name}
        userName={session.user.name ?? "User"}
        role={role}
        plan={company.plan}
      >
        {children}
      </AppShell>

      <Toaster position="top-right" />
    </>
  );
}