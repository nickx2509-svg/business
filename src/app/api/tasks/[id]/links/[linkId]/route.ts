// api/files/links/[linkId]/route.ts
import { NextResponse } from "next/server";
import connectDB from "../../../../../../lib/db";
import taskLinkModel from "../../../../../../model/taskLink.model";

export async function DELETE(
  req: Request,
  {
    params,
  }: {
    params: Promise<{
      linkId: string;
    }>;
  },
) {
  await connectDB();

  const { linkId } = await params;

  await taskLinkModel.findByIdAndDelete(linkId);

  return NextResponse.json({
    success: true,
  });
}
