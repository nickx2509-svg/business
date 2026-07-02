import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../auth";
import connectDB from "../../../lib/db";
import Task from "../../../model/task.model";
import Team from "../../../model/team.model";
import TeamMember from "../../../model/TeamMember";
import User from "../../../model/user.model";
import Membership from "../../../model/membership.model";
type SearchResult = {
  id: string;
  type: "task" | "employee" | "team";
  title: string;
  subtitle: string;
  href: string;
};

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(req.url);

    const q = searchParams.get("q")?.trim();

    if (!q) {
      return NextResponse.json([]);
    }

    const role = session.user.role;
    const companyId = session.user.companyId;
    const userId = session.user.id;
    if (!companyId) {
      return NextResponse.json([], { status: 200 });
    }
    const companyObjectId = new mongoose.Types.ObjectId(companyId);

    const regex = new RegExp(escapeRegex(q), "i");

    const results: SearchResult[] = [];

    // ==================================================
    // EMPLOYEE
    // ==================================================

    if (role === "EMPLOYEE") {
      const tasks = await Task.find({
        companyId: companyObjectId,
        assignedToUserId: userId,
        isArchived: false,
        $or: [{ title: regex }, { description: regex }],
      })
        .limit(10)
        .lean();

      results.push(
        ...tasks.map((task: any) => ({
          id: String(task._id),
          type: "task" as const,
          title: task.title,
          subtitle: task.status,
          href: `/tasks/${task._id}`,
        })),
      );
    }

    // ==================================================
    // MANAGER
    // ==================================================

    if (role === "MANAGER") {
      const teams = await Team.find({
        companyId: companyObjectId,
        managerId: userId,
      }).lean();

      const teamIds = teams.map((team: any) => team._id);

      const members = await TeamMember.find({
        companyId: companyObjectId,
        teamId: { $in: teamIds },
      }).lean();

      const memberIds = members.map((member: any) => member.userId);

      const tasks = await Task.find({
        companyId: companyObjectId,
        assignedToUserId: {
          $in: memberIds,
        },
        isArchived: false,
        $or: [{ title: regex }, { description: regex }],
      })
        .limit(10)
        .lean();

      results.push(
        ...tasks.map((task: any) => ({
          id: String(task._id),
          type: "task" as const,
          title: task.title,
          subtitle: task.status,
          href: `/tasks/${task._id}`,
        })),
      );

      const memberships = await Membership.find({
        companyId: companyObjectId,
      })
        .select("userId")
        .lean();

      const userIds = memberships.map((membership: any) => membership.userId);
      const users = await (User as any)
        .find({
          _id: {
            $in: userIds,
          },
          name: regex,
        })
        .limit(10)
        .lean();

      results.push(
        ...users.map((user: any) => ({
          id: String(user._id),
          type: "employee" as const,
          title: user.name,
          subtitle: user.email,
          href: `/employees/${user._id}`,
        })),
      );
    }

    // ==================================================
    // ADMIN
    // ==================================================

    if (role === "ADMIN") {
      const tasks = await Task.find({
        companyId: companyObjectId,
        isArchived: false,
        $or: [{ title: regex }, { description: regex }],
      })
        .limit(10)
        .lean();

      results.push(
        ...tasks.map((task: any) => ({
          id: String(task._id),
          type: "task" as const,
          title: task.title,
          subtitle: task.status,
          href: `/tasks/${task._id}`,
        })),
      );

      const memberships = await Membership.find({
        companyId: companyObjectId,
      })
        .select("userId")
        .lean();

      const userIds = memberships.map((m: any) => m.userId);

      const users = await (User as any)
        .find({
          _id: {
            $in: userIds,
          },
          name: regex,
        })
        .limit(10)
        .lean();

      results.push(
        ...users.map((user: any) => ({
          id: String(user._id),
          type: "employee" as const,
          title: user.name,
          subtitle: user.email,
          href: `/employees/${user._id}`,
        })),
      );

      const teams = await Team.find({
        companyId: companyObjectId,
        name: regex,
      })
        .limit(10)
        .lean();

      results.push(
        ...teams.map((team: any) => ({
          id: String(team._id),
          type: "team" as const,
          title: team.name,
          subtitle: "Team",
          href: `/teams/${team._id}`,
        })),
      );
    }

    return NextResponse.json(results);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        message: "Search failed",
      },
      {
        status: 500,
      },
    );
  }
}
