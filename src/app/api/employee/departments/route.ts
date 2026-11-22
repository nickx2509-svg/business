import { NextResponse } from "next/server";
import { requireEmployee } from "../../../../lib/api/employee/requireEmployee";
import { getDepartmentDetail } from "../../../../lib/services/department.service";


export async function GET() {
  const guard = await requireEmployee();
  if ("error" in guard) return guard.error;

  const department = await getDepartmentDetail(guard.user.companyId, guard.user.departmentId);

  if (!department) {
    return NextResponse.json({ error: "Department not found" }, { status: 404 });
  }

  return NextResponse.json({ department });
}