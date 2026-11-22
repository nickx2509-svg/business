// lib/department-stats.ts
//
// Shared aggregation helpers for the Department APIs.
//
// IMPORTANT — honesty about what's real vs. placeholder:
// - totalEmployees / totalManagers / totalTeams / totalProjects / task pipeline
//   counts are REAL, computed straight from your collections.
// - completionRate / onTimeRate / qualityScore are REAL (derived from Task fields).
// - productivity / utilization / departmentHealth are HEURISTIC MVP SCORES built
//   from the numbers above. They are not backed by a dedicated analytics model.
//   Good enough to render something meaningful today; swap out the formulas
//   in `computeHeuristicScores()` once you build a real analytics pipeline.
// - goals / technologies / risks / aiInsights / announcements / recentActivity
//   (shown in the dummy UI data) have NO backing schema at all right now.
//   They are intentionally NOT returned by these helpers — see the detail
//   route for where recentActivity is derived from real TaskEvents instead.

import mongoose from "mongoose";
import Task from "../model/task.model";
import Membership from "../model/membership.model";
import Team from "../model/team.model";
import Project from "../model/project.model";

const oid = (id: string | mongoose.Types.ObjectId) =>
  typeof id === "string" ? new mongoose.Types.ObjectId(id) : id;

// ==============================
// TASK PIPELINE
// ==============================

export interface DepartmentTaskPipeline {
  totalTasks: number;
  queuedTasks: number;
  committedTasks: number;
  inFocusTasks: number;
  pausedTasks: number;
  proofSubmittedTasks: number;
  blockedTasks: number;
  rejectedTasks: number;
  verifiedTasks: number;
  closedTasks: number;
}

const EMPTY_PIPELINE: DepartmentTaskPipeline = {
  totalTasks: 0,
  queuedTasks: 0,
  committedTasks: 0,
  inFocusTasks: 0,
  pausedTasks: 0,
  proofSubmittedTasks: 0,
  blockedTasks: 0,
  rejectedTasks: 0,
  verifiedTasks: 0,
  closedTasks: 0,
};

const STATUS_TO_KEY: Record<string, keyof DepartmentTaskPipeline> = {
  QUEUED: "queuedTasks",
  COMMITTED: "committedTasks",
  IN_FOCUS: "inFocusTasks",
  PAUSED: "pausedTasks",
  PROOF_SUBMITTED: "proofSubmittedTasks",
  BLOCKED: "blockedTasks",
  REJECTED: "rejectedTasks",
  VERIFIED: "verifiedTasks",
  CLOSED: "closedTasks",
};

export async function getTaskPipeline(
  companyId: string | mongoose.Types.ObjectId,
  departmentId: string | mongoose.Types.ObjectId,
): Promise<DepartmentTaskPipeline> {
  const rows = await Task.aggregate([
    {
      $match: {
        companyId: oid(companyId),
        departmentId: oid(departmentId),
        isArchived: { $ne: true },
      },
    },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const pipeline: DepartmentTaskPipeline = { ...EMPTY_PIPELINE };

  for (const row of rows) {
    const key = STATUS_TO_KEY[row._id as string];
    if (key) {
      pipeline[key] = row.count;
      pipeline.totalTasks += row.count;
    }
  }

  return pipeline;
}

// ==============================
// QUALITY + ON-TIME RATE
// ==============================

export interface QualityAndTiming {
  qualityScore: number; // avg of qualityRating (1-5), 0 if no rated tasks
  onTimeRate: number; // % of VERIFIED/CLOSED tasks finished by deadline
  completionRate: number; // % of tasks VERIFIED or CLOSED
}

export async function getQualityAndTiming(
  companyId: string | mongoose.Types.ObjectId,
  departmentId: string | mongoose.Types.ObjectId,
  totalTasks: number,
): Promise<QualityAndTiming> {
  if (totalTasks === 0) {
    return { qualityScore: 0, onTimeRate: 0, completionRate: 0 };
  }

  const [result] = await Task.aggregate([
    {
      $match: {
        companyId: oid(companyId),
        departmentId: oid(departmentId),
        isArchived: { $ne: true },
      },
    },
    {
      $group: {
        _id: null,
        avgQuality: { $avg: "$qualityRating" },
        completedCount: {
          $sum: {
            $cond: [{ $in: ["$status", ["VERIFIED", "CLOSED"]] }, 1, 0],
          },
        },
        onTimeCount: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $in: ["$status", ["VERIFIED", "CLOSED"]] },
                  {
                    $or: [
                      { $eq: ["$deadline", null] },
                      { $lte: ["$endedAt", "$deadline"] },
                    ],
                  },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
  ]);

  const completedCount = result?.completedCount ?? 0;

  return {
    qualityScore: result?.avgQuality
      ? Math.round(result.avgQuality * 10) / 10
      : 0,
    onTimeRate:
      completedCount > 0
        ? Math.round((result.onTimeCount / completedCount) * 100)
        : 0,
    completionRate: Math.round((completedCount / totalTasks) * 100),
  };
}

// ==============================
// HEADCOUNT
// ==============================

export interface DepartmentHeadcount {
  totalEmployees: number;
  totalManagers: number;
  totalTeams: number;
  totalProjects: number;
}

export async function getDepartmentHeadcount(
  companyId: string | mongoose.Types.ObjectId,
  departmentId: string | mongoose.Types.ObjectId,
): Promise<DepartmentHeadcount> {
  const [totalEmployees, totalManagers, totalTeams, totalProjects] =
    await Promise.all([
      Membership.countDocuments({
        companyId: oid(companyId),
        departmentId: oid(departmentId),
      }),
      Membership.countDocuments({
        companyId: oid(companyId),
        departmentId: oid(departmentId),
        role: "MANAGER",
      }),
      Team.countDocuments({
        companyId: oid(companyId),
        departmentId: oid(departmentId),
      }),
      Project.countDocuments({
        companyId: oid(companyId),
        departmentId: oid(departmentId),
        isArchived: { $ne: true },
      }),
    ]);

  return { totalEmployees, totalManagers, totalTeams, totalProjects };
}

// ==============================
// HEURISTIC SCORES (clearly labelled placeholders)
// ==============================

export function computeHeuristicScores(input: {
  totalEmployees: number;
  activeEmployees: number; // employees with at least one open task
  completionRate: number;
  onTimeRate: number;
  blockedTasks: number;
  totalTasks: number;
}) {
  const { totalEmployees, activeEmployees, completionRate, onTimeRate, blockedTasks, totalTasks } =
    input;

  const utilization =
    totalEmployees > 0
      ? Math.round((activeEmployees / totalEmployees) * 100)
      : 0;

  const blockedRate = totalTasks > 0 ? (blockedTasks / totalTasks) * 100 : 0;

  // simple weighted composite — swap for a real model later
  const productivity = Math.round(completionRate * 0.6 + onTimeRate * 0.4);

  const departmentHealth = Math.round(
    completionRate * 0.4 + onTimeRate * 0.3 + (100 - blockedRate) * 0.3,
  );

  return {
    productivity: Math.min(100, Math.max(0, productivity)),
    utilization: Math.min(100, Math.max(0, utilization)),
    departmentHealth: Math.min(100, Math.max(0, departmentHealth)),
  };
}

// ==============================
// ACTIVE EMPLOYEES (for utilization heuristic)
// ==============================

export async function getActiveEmployeeCount(
  companyId: string | mongoose.Types.ObjectId,
  departmentId: string | mongoose.Types.ObjectId,
): Promise<number> {
  const activeUserIds = await Task.distinct("assignedToUserId", {
    companyId: oid(companyId),
    departmentId: oid(departmentId),
    isArchived: { $ne: true },
    status: { $in: ["COMMITTED", "IN_FOCUS", "PAUSED", "PROOF_SUBMITTED"] },
    assignedToUserId: { $ne: null },
  });
  return activeUserIds.length;
}

// ==============================
// PUTTING IT ALL TOGETHER — used by the list route (one dept)
// ==============================

export async function getDepartmentMetrics(
  companyId: string | mongoose.Types.ObjectId,
  departmentId: string | mongoose.Types.ObjectId,
) {
  const [pipeline, headcount] = await Promise.all([
    getTaskPipeline(companyId, departmentId),
    getDepartmentHeadcount(companyId, departmentId),
  ]);

  const [quality, activeEmployees] = await Promise.all([
    getQualityAndTiming(companyId, departmentId, pipeline.totalTasks),
    getActiveEmployeeCount(companyId, departmentId),
  ]);

  const heuristics = computeHeuristicScores({
    totalEmployees: headcount.totalEmployees,
    activeEmployees,
    completionRate: quality.completionRate,
    onTimeRate: quality.onTimeRate,
    blockedTasks: pipeline.blockedTasks,
    totalTasks: pipeline.totalTasks,
  });

  return {
    ...headcount,
    ...pipeline,
    ...quality,
    ...heuristics,
  };
}