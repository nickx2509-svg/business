import { NextResponse } from "next/server";
import { api, readBody } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { exportReport } from "../../../../lib/reports/reports.service";


export const runtime = "nodejs"; // PDFKit and ExcelJS need Node

export const POST = api(async (req) => {
  const me = await gate(req);
  const f = await exportReport(me, await readBody(req));
  const res = new NextResponse(new Uint8Array(f.buf), { status: 200 });
  res.headers.set("Content-Type", f.mime);
  res.headers.set("Content-Length", String(f.buf.length));
  res.headers.set("Content-Disposition", `attachment; filename="${f.filename}"`);
  res.headers.set("Cache-Control", "private, no-store");
  res.headers.set("X-Content-Type-Options", "nosniff");
  return res;
});