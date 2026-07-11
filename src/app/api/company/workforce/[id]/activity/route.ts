import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../../../lib/db";
import TaskEvent from "../../../../../../model/taskEvent";
import { auth } from "../../../../../../auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();

    const session = await auth();

    const { id } = await params;

    if (!session?.user?.companyId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const activity = await TaskEvent.find({
      actorUserId: params.id,
      companyId: session.user.companyId,
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    return NextResponse.json({
      activity,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
