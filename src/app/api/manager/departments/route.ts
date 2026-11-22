import { NextResponse } from "next/server";
import { getDepartmentDetail } from "../../../../lib/services/department.service";
import { requireManager } from "../../../../lib/api/manager/requireManager";

export async function GET() {
  const guard = await requireManager();
  if ("error" in guard) return guard.error;

  const department = await getDepartmentDetail(guard.user.companyId, guard.user.departmentId);

  if (!department) {
    return NextResponse.json({ error: "Department not found" }, { status: 404 });
  }

  // No new service — just filtering the teams array the service already returned
  const myTeams = department.teams.filter((t) => t.managerId === guard.user.id);

  return NextResponse.json({
    department: {
      ...department,
      myRole: "MANAGER" as const,
      myTeams,
    },
  });
}