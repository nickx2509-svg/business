import { Types } from "mongoose";

import { getProject, visibleFilter, type PMe } from "./projects.access";
import connectDB from "../db";
import projectPinModel from "../../model/projectPin.model";
import { AuthError } from "../auth/auth.errors";
import projectModel from "../../model/project.model";
import projectFileModel from "../../model/projectFile.model";
import { removeFile } from "../tasks/storage";
import TaskModal from "../../components/tasks/TaskModal";

const MAX_PINS = 8;
const sid = (v: unknown) => String(v);

export async function pinnedIds(me: PMe): Promise<string[]> {
  await connectDB();
  return (await projectPinModel.find({ companyId: me.companyId, userId: me.userId }).distinct("projectId")).map(sid);
}

/* A person can only pin a project they can see */
export async function setPin(me: PMe, id: string, value: unknown) {
  await connectDB();
  const p = await getProject(me, id);
  if (value === true) {
    const has = await projectPinModel.exists({ userId: me.userId, projectId: p._id });
    if (!has && (await projectPinModel.countDocuments({ companyId: me.companyId, userId: me.userId })) >= MAX_PINS) {
      throw new AuthError(409, "LIMIT", `You can pin up to ${MAX_PINS} projects. Unpin one first.`);
    }
    await projectPinModel.updateOne({ userId: me.userId, projectId: p._id }, { $setOnInsert: { companyId: me.companyId, userId: me.userId, projectId: p._id } }, { upsert: true });
  } else {
    await projectPinModel.deleteOne({ userId: me.userId, projectId: p._id });
  }
  return { pinned: value === true };
}

export async function pinnedProjects(me: PMe) {
  const ids = await pinnedIds(me);
  if (!ids.length) return { projects: [] };
  const rows = await projectModel.find({ $and: [{ _id: { $in: ids } }, visibleFilter(me)] }).select("name key").sort({ name: 1 }).lean<{ _id: Types.ObjectId; name: string; key: string }[]>();
  return { projects: rows.map((p) => ({ id: sid(p._id), name: p.name, key: p.key })) };
}

/* Permanent delete (admin only). Tasks stay, they just lose the project link. */
export async function deleteProject(me: PMe, id: string) {
  await connectDB();
  if (me.role !== "ADMIN") throw new AuthError(403, "FORBIDDEN", "Only an admin can delete a project.");
  const p = await getProject(me, id);
  const files = await projectFileModel.find({ projectId: p._id, companyId: me.companyId }).select("key").lean<{ key: string }[]>();
  await Promise.all(files.map((f) => removeFile(f.key)));
  await projectFileModel.deleteMany({ projectId: p._id, companyId: me.companyId });
  await TaskModal.updateMany({ companyId: me.companyId, projectId: p._id }, { $set: { projectId: null } });
  await projectPinModel.deleteMany({ projectId: p._id });
  await projectModel.deleteOne({ _id: p._id, companyId: me.companyId });
  return { deleted: true };
}