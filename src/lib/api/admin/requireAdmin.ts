import { NextResponse } from "next/server";
import { auth } from "../../../auth";

export async function requireAdmin() {
  const session = await auth();

  if (!session?.user?.id) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    } as const;
  }

  if (session.user.role !== "ADMIN") {
    return {
      error: NextResponse.json(
        { error: "Forbidden — admin only" },
        { status: 403 },
      ),
    } as const;
  }

  if (!session.user.companyId) {
    return {
      error: NextResponse.json(
        { error: "No active company membership on this account" },
        { status: 403 },
      ),
    } as const;
  }

  return {
    user: {
      id: session.user.id,
      companyId: session.user.companyId,
      role: session.user.role,
    },
  } as const;
}