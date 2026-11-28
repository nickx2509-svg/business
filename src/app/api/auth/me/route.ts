import { NextResponse, NextRequest } from "next/server";
import { api } from "../../../../lib/auth/auth.http";
import { authenticate, listWorkspaces } from "../../../../lib/auth/session.service";

export const GET = api(async (req: NextRequest) => {
  const me = await authenticate(req);
  
  return NextResponse.json({
    user: { id: me.userId, name: me.name, email: me.email },
    companyId: me.companyId,
    role: me.role,
    workspaces: await listWorkspaces(me.userId),
  });
});