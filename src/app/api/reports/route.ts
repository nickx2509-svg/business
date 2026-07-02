import { NextRequest, NextResponse } from "next/server";

import connectDB from "../../../lib/db";

import { auth } from "../../../auth";

import Project from "../../../model/project.model";

import Task from "../../../model/task.model";

import User from "../../../model/user.model";

import Team from "../../../model/team.model";

import ProjectMember from "../../../model/projectMember.model";
import Membership from "../../../model/membership.model";

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          message: "Unauthorized",
        },
        {
          status: 401,
        },
      );
    }

    const companyId = session.user.companyId;

    // QUERY PARAMS

    const searchParams = req.nextUrl.searchParams;

    const type = searchParams.get("type") || "All Reports";

    const status = searchParams.get("status") || "All Status";

    const search = searchParams.get("search") || "";

    let reports: any[] = [];

    // =====================================================
    // PROJECT REPORTS
    // =====================================================

    if (type === "All Reports" || type === "Projects") {
      const projects = await Project.find({
        companyId,

        isArchived: false,

        title: {
          $regex: search,
          $options: "i",
        },
      }).lean();

      const projectReports = await Promise.all(
        projects.map(async (project: any) => {
          const tasks = await Task.find({
            projectId: project._id,
          }).lean();

          const activePeople = await ProjectMember.countDocuments({
            projectId: project._id,
          });

          const completed = tasks.filter(
            (task: any) => task.status === "CLOSED",
          ).length;

          const blocked = tasks.filter(
            (task: any) => task.status === "BLOCKED",
          ).length;

          const overdue = tasks.filter((task: any) => {
            if (!task.deadline) return false;

            return (
              new Date(task.dueDate) < new Date() && task.status !== "CLOSED"
            );
          }).length;

          const progress =
            tasks.length === 0
              ? 0
              : Math.round((completed / tasks.length) * 100);

          let health = "Healthy";

          if (blocked >= 5) {
            health = "Blocked";
          } else if (overdue >= 5) {
            health = "At Risk";
          }

          return {
            id: project._id,

            type: "Projects",

            title: project.title,

            description: project.description || "No description available.",

            health,

            progress,

            totalTasks: tasks.length,

            completed,

            blocked,

            overdue,

            activePeople,

            updatedAt: new Date(project.updatedAt).toLocaleDateString(),
          };
        }),
      );

      reports.push(...projectReports);
    }

    // =====================================================
    // TEAM REPORTS
    // =====================================================
    // =====================================================
    // TEAM REPORTS
    // =====================================================

    if (type === "All Reports" || type === "Teams") {
      const teams = await Team.find({
        companyId,

        name: {
          $regex: search,
          $options: "i",
        },
      }).lean();

      const teamReports = await Promise.all(
        teams.map(async (team: any) => {
          const tasks = await Task.find({
            companyId,
            assignedToTeamId: team._id,
            isArchived: false,
          }).lean();

          const completed = tasks.filter(
            (task: any) => task.status === "CLOSED",
          ).length;

          const blocked = tasks.filter(
            (task: any) => task.status === "BLOCKED",
          ).length;

          const overdue = tasks.filter((task: any) => {
            if (!task.deadline) return false;

            return (
              new Date(task.deadline) < new Date() && task.status !== "CLOSED"
            );
          }).length;

          const progress =
            tasks.length === 0
              ? 0
              : Math.round((completed / tasks.length) * 100);

          let health = "Healthy";

          if (blocked >= 5) {
            health = "Blocked";
          } else if (overdue >= 5) {
            health = "At Risk";
          }

          return {
            id: team._id,

            type: "Teams",

            title: team.name,

            description:
              team.description || "Team execution and productivity analytics.",

            health,

            progress,

            totalTasks: tasks.length,

            completed,

            blocked,

            overdue,

            activePeople: 1,

            updatedAt: new Date(team.updatedAt).toLocaleDateString(),
          };
        }),
      );

      reports.push(...teamReports);
    }
    // =====================================================
    // PEOPLE REPORTS
    // =====================================================

    // =====================================================
    // PEOPLE REPORTS
    // =====================================================

    if (type === "All Reports" || type === "People") {
      const memberships = await Membership.find({
        companyId,
        status: "ACTIVE",
      }).lean();

      const userIds = memberships.map((membership: any) => membership.userId);

      const users = await User.find({
        _id: {
          $in: userIds,
        },

        name: {
          $regex: search,
          $options: "i",
        },
      }).lean();

      const peopleReports = await Promise.all(
        users.map(async (user: any) => {
          const tasks = await Task.find({
            companyId,
            assignedToUserId: user._id,
            isArchived: false,
          }).lean();

          const completed = tasks.filter(
            (task: any) => task.status === "CLOSED",
          ).length;

          const blocked = tasks.filter(
            (task: any) => task.status === "BLOCKED",
          ).length;

          const overdue = tasks.filter((task: any) => {
            if (!task.deadline) return false;

            return (
              new Date(task.deadline) < new Date() && task.status !== "CLOSED"
            );
          }).length;

          const progress =
            tasks.length === 0
              ? 0
              : Math.round((completed / tasks.length) * 100);

          let health = "Healthy";

          if (blocked >= 5) {
            health = "Blocked";
          } else if (overdue >= 5) {
            health = "At Risk";
          }

          return {
            id: user._id,

            type: "People",

            title: user.name,

            description: "Employee execution performance analytics.",

            health,

            progress,

            totalTasks: tasks.length,

            completed,

            blocked,

            overdue,

            activePeople: 1,

            updatedAt: new Date(user.updatedAt).toLocaleDateString(),
          };
        }),
      );

      reports.push(...peopleReports);
    }

    // =====================================================
    // STATUS FILTER
    // =====================================================

    const filteredReports = reports.filter((item) => {
      const matchStatus = status === "All Status" || item.health === status;

      return matchStatus;
    });

    // SORT

    filteredReports.sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );

    return NextResponse.json(
      {
        reports: filteredReports,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        message: "Internal server error",
      },
      {
        status: 500,
      },
    );
  }
}
