import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "../../../auth";
import connectDB from "../../../lib/db";

import Task from "../../../model/task.model";
import Project from "../../../model/project.model";
import Team from "../../../model/team.model";
import Membership from "../../../model/membership.model";

import {
  buildPriorityItem,
  buildProofReviewItem,
  buildProjectApprovalItem,
  buildOrganizationItems,
} from "../../../lib/action-center/build";

export const GET = async () => {
  try {
    await connectDB();
    const session = await auth();

    if (!session || !session.user) {
      return NextResponse.json({ error: "UNAUTHORISED" }, { status: 401 });
    }

    const companyId = session.user.companyId;
    const userId = session.user.id;

    if (!companyId) {
      return NextResponse.json({ error: "NO COMPANY FOUND" }, { status: 404 });
    }

    const membership = await Membership.findOne({ userId, companyId }).lean();

    if (!membership) {
      return NextResponse.json(
        { error: "NO MEMBERSHIP FOUND" },
        { status: 404 },
      );
    }

    const role = membership.role; // "ADMIN" | "MANAGER" | "EMPLOYEE"
    const companyObjId = new mongoose.Types.ObjectId(companyId);
    const userObjId = new mongoose.Types.ObjectId(userId);

    const items: any[] = [];

    // ── 1. PRIORITY TAB — my own tasks (every role) ──────────────────────
    const myTasks = await Task.find({
      companyId: companyObjId,
      assignedToUserId: userObjId,
      isArchived: { $ne: true },
      status: { $in: ["QUEUED", "COMMITTED", "REJECTED", "PROOF_SUBMITTED"] },
    })
      .populate("projectId", "title")
      .sort({ deadline: 1 })
      .lean();

    myTasks.forEach((task) => items.push(buildPriorityItem(task)));

    // ── 2. REVIEWS TAB — proof reviews + project approvals ───────────────
    if (role === "MANAGER" || role === "ADMIN") {
      let reviewUserIds: mongoose.Types.ObjectId[] = [];

      if (role === "MANAGER") {
        const myTeams = await Team.find({
          companyId: companyObjId,
          managerId: userObjId,
          status: "ACTIVE",
        })
          .select("memberIds")
          .lean();

        const memberSet = new Set<string>();
        myTeams.forEach((t) =>
          (t.memberIds || []).forEach((id: any) =>
            memberSet.add(id.toString()),
          ),
        );
        reviewUserIds = Array.from(memberSet).map(
          (id) => new mongoose.Types.ObjectId(id),
        );
      }

      const canQueryReviews = role === "ADMIN" || reviewUserIds.length > 0;

      if (canQueryReviews) {
        const proofFilter: any = {
          companyId: companyObjId,
          status: "PROOF_SUBMITTED",
          isArchived: { $ne: true },
        };
        if (role === "MANAGER") {
          proofFilter.assignedToUserId = { $in: reviewUserIds };
        }

        const proofTasks = await Task.find(proofFilter)
          .populate("assignedToUserId", "name")
          .populate("projectId", "title")
          .sort({ updatedAt: -1 })
          .lean();

        proofTasks.forEach((task) => items.push(buildProofReviewItem(task)));
      }

      if (role === "ADMIN") {
        const pendingProjects = await Project.find({
          companyId: companyObjId,
          approvalStatus: "PENDING",
        })
          .populate("createdByUserId", "name")
          .sort({ createdAt: 1 })
          .lean();

        pendingProjects.forEach((project) =>
          items.push(buildProjectApprovalItem(project)),
        );
      }
    }

    // ── 3. ORGANIZATION TAB — company health checks (admin only) ─────────
    if (role === "ADMIN") {
      const orgItems = await buildOrganizationItems(
        companyObjId,
        Membership,
        Team,
        Project,
      );
      items.push(...orgItems);
    }

    return NextResponse.json({ items }, { status: 200 });
  } catch (error: any) {
    console.error("ACTION_CENTER_GET_ERROR:", error);
    return NextResponse.json(
      { error: "SOMETHING WENT WRONG" },
      { status: 500 },
    );
  }
};
