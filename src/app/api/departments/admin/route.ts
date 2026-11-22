import { NextRequest, NextResponse } from "next/server";
import { createDepartment, listDepartments } from "../../../../lib/services/department.service";
import { requireAdmin } from "../../../../lib/api/admin/requireAdmin";

export async function GET() {
  const guard = await requireAdmin();
  if ("error" in guard) return guard.error;

  const departments = await listDepartments(guard.user.companyId);
  console.log("Querying with companyId:", guard.user.companyId);
  return NextResponse.json({ departments });
}

export async function POST(req: NextRequest) {
  const guard = await requireAdmin();

  if ("error" in guard) return guard.error;

  const body = await req.json();

  console.log("Department request body:", body);

  if (
    !body.name ||
    typeof body.name !== "string" ||
    !body.name.trim()
  ) {
    return NextResponse.json(
      { error: "Department name is required" },
      { status: 400 }
    );
  }

  try {
    const department = await createDepartment(
      guard.user.companyId,
      guard.user.id,
      {
        name: body.name.trim(),
        description: body.description,
        headId: body.headId,
        budget: body.budget,
        color: body.color,
      }
    );

    return NextResponse.json(
      { department },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create department error:", err);

    const message =
      err instanceof Error
        ? err.message
        : "Failed to create department";

    return NextResponse.json(
      { error: message },
      { status: 400 }
    );
  }
}