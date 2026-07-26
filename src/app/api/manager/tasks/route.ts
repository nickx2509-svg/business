import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../lib/db";
import { auth } from "../../../../auth";
import Team from "../../../../model/team.model";
import TeamMember from "../../../../model/TeamMember";
import Task from "../../../../model/task.model";
import {
  formatLastActivity,
  formatMinutes,
  formatSeconds,
} from "../../../../lib/format/durations";
import { formatDueDate } from "../../../../lib/format/formatDueDate";
import { getActionLabel } from "../../../../lib/format/getActionLabel";

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 },
      );
    }

    if (session.user.role !== "MANAGER") {
      return NextResponse.json(
        {
          success: false,
          message: "Only managers can access this",
        },
        { status: 403 },
      );
    }

    const { searchParams } = new URL(req.url);

    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";
    const priority = searchParams.get("priority") || "";
    const unit = searchParams.get("unit") || "";
    const person = searchParams.get("person") || "";

    console.log("FILTERS", {
      search,
      status,
      priority,
      unit,
      person,
    });

    // =========================================
    // GET ALL MANAGER TEAMS
    // =========================================

    const teams = await Team.find({
      managerId: session.user.id,
      companyId: session.user.companyId,
      status: "ACTIVE",
    }).lean();

    console.log("TEAMS", teams);

    if (!teams.length) {
      return NextResponse.json({
        success: true,
        tasks: [],
        filters: {
          units: [],
          people: [],
        },
      });
    }

    const teamIds = teams.map((team: any) => team._id);

    // =========================================
    // GET ALL TEAM MEMBERS
    // =========================================

    const members = await TeamMember.find({
      companyId: session.user.companyId,
      teamId: {
        $in: teamIds,
      },
    }).lean();

    console.log("MEMBERS", members);

    const memberIds = members.map((member: any) => member.userId);

    // =========================================
    // FILTER DATA
    // =========================================

    const peopleData = await TeamMember.find({
      companyId: session.user.companyId,
      teamId: {
        $in: teamIds,
      },
    })
      .populate({
        path: "userId",
        select: "name",
      })
      .lean();

    const unitsData = await Team.find({
      companyId: session.user.companyId,
      managerId: session.user.id,
      status: "ACTIVE",
    })
      .select("name")
      .lean();

    // =========================================
    // TASK QUERY
    // =========================================

    const query: any = {
      companyId: session.user.companyId,

      assignedToUserId: {
        $in: memberIds,
      },

      isArchived: false,
    };

    // SEARCH

    if (search.trim()) {
      query.title = {
        $regex: search,
        $options: "i",
      };
    }

    // STATUS

    if (status && status !== "All Status") {
      query.status = status;
    }

    // PRIORITY

    if (priority && priority !== "All Priority") {
      query.priority = priority;
    }

    // UNIT

    if (unit && unit !== "All Units") {
      const selectedTeam = await Team.findOne({
        companyId: session.user.companyId,
        managerId: session.user.id,
        name: unit,
      });

      if (selectedTeam) {
        query.assignedToTeamId = selectedTeam._id;
      }
    }

    // PERSON

    if (person && person !== "My Team") {
      const selectedPerson = peopleData.find(
        (item: any) => item.userId?.name === person,
      );

      if (selectedPerson?.userId?._id) {
        query.assignedToUserId = selectedPerson.userId._id;
      }
    }

    console.log("FINAL QUERY");
    console.log(JSON.stringify(query, null, 2));

    // =========================================
    // TASKS
    // =========================================

    const tasks = await Task.find(query)
      .populate({
        path: "assignedToUserId",
        select: "name image",
      })
      .populate({
        path: "assignedToTeamId",
        select: "name",
      })
      .populate({
        path: "projectId",
        select: "title",
      })
      .populate({
        path: "createdByUserId",
        select: "name",
      })
      .sort({
        createdAt: -1,
      })
      .lean();

    console.log("TASK COUNT", tasks.length);

    const formattedTasks = tasks.map((task: any) => ({
      id: task._id.toString(),

      title: task.title,

      description: task.description ?? "",

      project: task.projectId
        ? {
            id: task.projectId._id.toString(),
            title: task.projectId.title,
          }
        : null,

      team: task.assignedToTeamId
        ? {
            id: task.assignedToTeamId._id.toString(),
            name: task.assignedToTeamId.name,
          }
        : null,

      assignedTo: task.assignedToUserId
        ? {
            id: task.assignedToUserId._id.toString(),
            name: task.assignedToUserId.name,
            image: task.assignedToUserId.image ?? "",
          }
        : null,

      assignedBy: task.createdByUserId
        ? {
            id: task.createdByUserId._id.toString(),
            name: task.createdByUserId.name,
          }
        : null,

      status: task.status,

      priority: task.priority,

      progress: task.completionPercentage ?? 0,

      expectedMinutes: task.expectedMinutes ?? 0,

      expectedTime: formatMinutes(task.expectedMinutes),

      deadline: task.deadline,

      dueLabel: formatDueDate(task.deadline),

      focusDuration: formatSeconds(task.focusAccumulatedSeconds),

      lastActivity: formatLastActivity(task.lastActivityAt),

      actionLabel: getActionLabel(task.status),
    }));
    return NextResponse.json({
      success: true,
      tasks: formattedTasks,

      filters: {
        units: unitsData.map((unit: any) => ({
          id: unit._id.toString(),
          name: unit.name,
        })),

        people: peopleData
          .filter((person: any) => person.userId)
          .map((person: any) => ({
            id: person.userId._id.toString(),
            name: person.userId.name,
          })),
      },
    });
  } catch (error) {
    console.log("MANAGER TASKS ERROR");
    console.log(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load tasks",
      },
      {
        status: 500,
      },
    );
  }
}
