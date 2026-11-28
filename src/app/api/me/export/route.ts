// src/app/api/me/export/route.ts   (a file download, so a plain handler)
import { NextRequest, NextResponse } from "next/server";
import { gate } from "../../../../lib/auth/gate";
import { exportMine } from "../../../../lib/me/me.service";

export async function GET(req: NextRequest) {
  try {
    const data = await exportMine(await gate(req));
    return new NextResponse(JSON.stringify(data, null, 2), { headers: { "Content-Type": "application/json", "Content-Disposition": 'attachment; filename="my-argus-data.json"', "Cache-Control": "private, no-store" } });
  } catch { return NextResponse.json({ success: false, error: { code: "FORBIDDEN", message: "Sign in again." } }, { status: 401 }); }
}