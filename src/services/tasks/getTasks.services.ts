import mongoose from "mongoose";
import Task from "../../model/task.model";
import TeamMember from "../../model/TeamMember";
import Team from "../../model/team.model";

void Team;

type Params = {
  userId: string;
  companyId: string;
  role: string;
  view: string;

  status?: string | null;
  priority?: string | null;
  assignedTo?: string | null;
};

export async function getTasksService({
  userId,
  companyId,
  role,
  view,
  status,
  priority,
  assignedTo,
}: Params) {
  const query: any = {
    companyId: new mongoose.Types.ObjectId(companyId),
    isArchived: false,
  };

  // FILTERS

  if (status) {
    query.status = status;
  }

  if (priority) {
    query.priority = priority;
  }

  if (assignedTo) {
    query.assignedToUserId = new mongoose.Types.ObjectId(assignedTo);
  }

  // =========================
  // ADMIN
  // =========================

  if (role === "ADMIN") {
    return await Task.find(query).sort({ createdAt: -1 });
  }

  // =========================
  // MANAGER
  // =========================

  if (role === "MANAGER") {
    const teamMembers = await TeamMember.find({
      companyId: new mongoose.Types.ObjectId(companyId),
    }).populate("teamId");

    const teamUserIds = teamMembers
      .filter((m: any) => m.teamId && m.teamId.managerId.toString() === userId)
      .map((m: any) => m.userId);

    query.assignedToUserId = {
      $in: teamUserIds,
    };

    return await Task.find(query).sort({ createdAt: -1 });
  }

  // =========================
  // EMPLOYEE
  // =========================

  if (role === "EMPLOYEE") {
    query.assignedToUserId = new mongoose.Types.ObjectId(userId);

    return await Task.find(query).sort({ createdAt: -1 });
  }

  return [];
}
