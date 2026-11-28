import { Types } from "mongoose";

import { getProject, type PMe } from "./projects.access";
import connectDB from "../db";
import { AuthError } from "../auth/auth.errors";
import TaskModal from "../../components/tasks/TaskModal";
import projectModel from "../../model/project.model";
import { notify } from "../notifications/notify";
import { DONE } from "../tasks/tasks.rules";

export const STATUSES = ["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED"] as const;
type Status = (typeof STATUSES)[number];
const sid = (v: unknown) => String(v);

export async function changeStatus(me: PMe, id: string, b: Record<string, unknown>) {
  await connectDB();
  const next = b.status as Status;
  if (!STATUSES.includes(next)) throw new AuthError(400, "VALIDATION_ERROR", "Choose a valid status.");
  const p = await getProject(me, id); // proves the project is visible to this person

  const owner = sid(p.ownerId) === me.userId;
  const member = (p.memberIds ?? []).some((m: unknown) => sid(m) === me.userId);
  if (!(me.role === "ADMIN" || owner || (me.role === "MANAGER" && member))) throw new AuthError(403, "FORBIDDEN", "Only the owner, a manager on the project or an admin can change its status.");
  if (p.status === next) return { status: next, unchanged: true };

  if (next === "COMPLETED" && b.force !== true) {
    const open = await TaskModal.countDocuments({ companyId: me.companyId, projectId: p._id, status: { $nin: DONE } });
    if (open > 0) throw new AuthError(409, "OPEN_TASKS", `${open} ${open === 1 ? "task is" : "tasks are"} still open. Finish them, or complete the project anyway.`);
  }

  const note = typeof b.note === "string" ? b.note.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, 200) : "";
  await projectModel.updateOne({ _id: p._id, companyId: me.companyId }, { $set: { status: next }, $push: { statusLog: { $each: [{ from: p.status, to: next, by: new Types.ObjectId(me.userId), at: new Date(), note }], $slice: -50 } } });

  const people = Array.from(new Set([sid(p.ownerId), ...(p.memberIds ?? []).map(sid)])).filter((x) => x !== me.userId);
  await notify(me.companyId, people, { type: "PROJECT_STATUS", title: `${p.name} is now ${next.toLowerCase().replace("_", " ")}`, link: `/projects/${sid(p._id)}`, actorId: me.userId });
  return { status: next };
}