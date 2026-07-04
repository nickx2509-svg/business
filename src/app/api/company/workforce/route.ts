import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../lib/db";
import { auth } from "../../../../auth";
import Membership from "../../../../model/membership.model";
import TeamMember from "../../../../model/TeamMember";
import User from "../../../../model/user.model";
import ProjectMember from "../../../../model/projectMember.model";
import ProjectTeam from "../../../../model/projectTeam.model";
import Project from "../../../../model/project.model";
import Task from "../../../../model/task.model";
import Department from "../../../../model/department.model";
import mongoose from "mongoose";
import Team from "../../../../model/team.model"; // or the correct filename
console.log("Team model:", Team.modelName);
console.log("Department model:", Department.modelName);
console.log(mongoose.modelNames());
export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "UNAUTHOIZED" }, { status: 400 });
    }
    const companyId = session.user.companyId;
    const membership = await Membership.find({
      companyId,
      status: "ACTIVE",
    })
      .populate({
        path: "userId",
        select: "name email image",
      })
      .populate({
        path: "departmentId",
        select: "name",
      })
      .lean();

    console.log("MEMBERSHIP TESTING");
    console.log(JSON.stringify(membership, null, 2));
    console.log(
      membership.map((m: any) => ({
        name: m.userId.name,
        departmentId: m.departmentId,
      })),
    );

    const teamMember = await TeamMember.find({
      companyId,
    })
      .populate({
        path: "teamId",
        select: "name managerId",
      })
      .lean();

    const projectMembers = await ProjectMember.find({}).lean();

    const projectTeams = await ProjectTeam.find({}).lean();

    console.log("Project Members", projectMembers);
    console.log("Project Teams", projectTeams);

    const projects = await Project.find({
      companyId,
    })
      .select("title")
      .lean();

    const user = await User.find({
      companyId,
    })
      .select("name")
      .lean();

    const userMap = new Map(user.map((u: any) => [String(u._id), u]));
    const projectMap = new Map(projects.map((p: any) => [String(p._id), p]));

    const people = await Promise.all(
      membership.map(async (member: any, index: number) => {
        const userTeams = teamMember.filter(
          (t: any) => String(t.userId) === String(member.userId._id),
        );

        const managers = userTeams
          .map((t: any) => {
            const manager = userMap.get(String(t.teamId.managerId));

            if (!manager) return null;

            return {
              id: manager._id,
              name: manager.name,
            };
          })
          .filter(Boolean);
        const directProjects = projectMembers.filter(
          (p: any) => String(p.userId) === String(member.userId._id),
        );
        const teamIds = userTeams.map((t: any) => String(t.teamId._id));

        const teamProjects = projectTeams.filter((pt: any) =>
          teamIds.includes(String(pt.teamId)),
        );

        const projectIds = [
          ...directProjects.map((p: any) => String(p.projectId)),
          ...teamProjects.map((p: any) => String(p.projectId)),
        ];

        const uniqueProjectIds = [...new Set(projectIds)];

        const userProjects = uniqueProjectIds
          .map((id) => projectMap.get(id))
          .filter(Boolean)
          .map((p: any) => ({
            id: p._id,
            title: p.title,
          }));

        const totalTasks = await Task.countDocuments({
          companyId,
          assignedToUserId: member.userId._id,
        });

        const completedTasks = await Task.countDocuments({
          companyId,
          assignedToUserId: member.userId._id,
          status: "VERIFIED",
        });

        const productivity =
          totalTasks === 0
            ? 0
            : Math.round((completedTasks / totalTasks) * 100);

        const pendingTasks = await Task.countDocuments({
          companyId,
          assignedToUserId: member.userId._id,
          status: {
            $in: ["QUEUED", "COMMITTED", "IN_FOCUS", "PROOF_SUBMITTED"],
          },
        });

        const blockedTasks = await Task.countDocuments({
          companyId,
          assignedToUserId: member.userId._id,
          status: "BLOCKED",
        });

        const pendingReview = await Task.countDocuments({
          companyId,
          assignedToUserId: member.userId._id,
          status: "PROOF_SUBMITTED",
        });

        const currentTask = await Task.findOne({
          companyId,
          assignedToUserId: member.userId._id,
          status: "IN_FOCUS",
        })
          .select("title projectId")
          .lean();

        const currentProject = currentTask?.projectId
          ? projectMap.get(String(currentTask.projectId))
          : null;

        let status = "ACTIVE";

        if (currentTask?.status === "IN_FOCUS") status = "ACTIVE";
        else if (blockedTasks > 0) status = "BUSY";

        const lastTask = await Task.findOne({
          companyId,
          assignedToUserId: member.userId._id,
        })
          .sort({ lastActivityAt: -1 })
          .select("lastActivityAt");

        const quality =
          productivity >= 90
            ? 95
            : productivity >= 75
              ? 88
              : productivity >= 50
                ? 75
                : 60;

        let executionHealth = "Healthy";

        if (blockedTasks > 3) executionHealth = "Critical";
        else if (pendingReview > 3) executionHealth = "Watch";
        const workload = Math.min(Math.round((pendingTasks / 20) * 100), 100);

        const today = new Date();

        today.setHours(0, 0, 0, 0);

        const todayTasks = await Task.find({
          companyId,
          assignedToUserId: member.userId._id,
          updatedAt: {
            $gte: today,
          },
        }).select("actualMinutes");

        const totalMinutes = todayTasks.reduce(
          (sum, task) => sum + (task.actualMinutes || 0),
          0,
        );

        const hours = Math.floor(totalMinutes / 60);

        const minutes = totalMinutes % 60;

        const focusToday = `${hours}h ${minutes}m`;
        console.log(member.departmentId);
        return {
          id: member.userId._id,

          name: member.userId.name,

          email: member.userId.email,

          role: member.role,

          avatar: member.userId.image,

          globalJobTitle: member.jobTitle,

          currentProject: currentProject?.title || "-",

          department: member.departmentId?.name || "-",

          joinedAt: member.createdAt,

          teams: userTeams.map((t: any) => ({
            id: t.teamId._id,
            name: t.teamId.name,
          })),

          employeeId: `EMP-${String(index + 1).padStart(3, "0")}`,

          managers,

          projects: userProjects,

          currentTask: currentTask?.title ?? "-",

          totalTasks,

          completedTasks,
          pendingTasks,
          blockedTasks,
          pendingReview,

          lastActive: lastTask?.lastActivityAt || null,

          productivity,

          status,

          quality,

          executionHealth,
          workload,
          focusToday,
        };
      }),
    );

    return NextResponse.json({
      workforce: people,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
