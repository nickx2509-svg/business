import { Suspense } from "react";
import connectDB from "../../../../lib/db";
import Company from "../../../../model/company.model";
import Membership from "../../../../model/membership.model";
import SettingsModal from "../../../../components/settings/SettingsModal";
import type { Ctx, Role } from "../../../../components/settings/settingsConfig";
import { auth } from "../../../../lib/auth/session";

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ workspace: string }>;
}) {
  const { workspace } = await params;
  const session = await auth();

  const role: Role =
    session?.user?.role === "ADMIN" || session?.user?.role === "MANAGER" ? session.user.role : "EMPLOYEE";

  let company: { name?: string; plan?: string; maxUsers?: number; maxManagers?: number } | null = null;
  let jobTitle = "";
  let memberCount = 0;

  if (session?.user?.id && session.user.companyId) {
    await connectDB();
    const [c, m, count] = await Promise.all([
      Company.findById(session.user.companyId).select("name plan maxUsers maxManagers").lean<{ name?: string; plan?: string; maxUsers?: number; maxManagers?: number }>(),
      Membership.findOne({ userId: session.user.id, companyId: session.user.companyId }).select("jobTitle").lean<{ jobTitle?: string }>(),
      Membership.countDocuments({ companyId: session.user.companyId, status: "ACTIVE" }),
    ]);
    company = c;
    jobTitle = m?.jobTitle ?? "";
    memberCount = count;
  }

  const ctx: Ctx = {
    slug: workspace,
    companyName: company?.name ?? "Workspace",
    name: session?.user?.name ?? "You",
    email: session?.user?.email ?? "",
    role,
    jobTitle,
    plan: company?.plan ?? "FREE",
    maxUsers: company?.maxUsers ?? 3,
    maxManagers: company?.maxManagers ?? 1,
    memberCount,
  };

  return (
    <Suspense fallback={null}>
      <SettingsModal ctx={ctx} />
    </Suspense>
  );
}