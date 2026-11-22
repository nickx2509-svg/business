import { Types } from "mongoose";
import { AuthError } from "../auth/auth.errors";
import projectModel from "../../model/project.model";
import mongoose from 'mongoose';

export type PMe = { userId: string; companyId: string; role: "ADMIN" | "MANAGER" | "EMPLOYEE" };
export type PDoc = {
  _id: Types.ObjectId; key: string; name: string; description: string; status: string; visibility: string;
  ownerId: Types.ObjectId; memberIds: Types.ObjectId[]; teamIds: Types.ObjectId[]; startAt: Date; dueAt: Date;
  milestones: { _id: Types.ObjectId; name: string; dueAt: Date | null; done: boolean }[];
  save: () => Promise<unknown>;
};

const sid = (v: unknown) => String(v);

/* Archived projects are hidden from everyone. Private ones only from people outside them (admins see all). */
export function visibleFilter(me: PMe): Record<string, unknown> {
  const base = { companyId: me.companyId, status: { $ne: "ARCHIVED" } };
  if (me.role === "ADMIN") return base;
  return { ...base, $or: [{ visibility: "COMPANY" }, { ownerId: me.userId }, { memberIds: me.userId }] };
}

/* A project you cannot see looks exactly like one that does not exist */
export async function getProject(me: PMe, id: string) {
  if (!Types.ObjectId.isValid(id)) throw new AuthError(404, "NOT_FOUND", "Project not found.");
  const p = await projectModel.findOne({ $and: [{ _id: id }, visibleFilter(me)] });
  if (!p) throw new AuthError(404, "NOT_FOUND", "Project not found.");
  return p as unknown as PDoc;
}

export const isOwner = (me: PMe, p: PDoc) => sid(p.ownerId) === me.userId;
export const isMember = (me: PMe, p: PDoc) => isOwner(me, p) || p.memberIds.some((m) => sid(m) === me.userId);
export const canManage = (me: PMe, p: PDoc) => me.role === "ADMIN" || (me.role === "MANAGER" && isOwner(me, p));
export const canContribute = (me: PMe, p: PDoc) => me.role === "ADMIN" || isMember(me, p);

/* Used by the task service when a task is attached to a project */
export async function assertCanAddTask(me: PMe, projectId: unknown) {
  if (typeof projectId !== "string") throw new AuthError(400, "VALIDATION_ERROR", "Invalid project.");
  const p = await getProject(me, projectId);
  if (!canContribute(me, p)) throw new AuthError(403, "FORBIDDEN", "You can only add tasks to projects you belong to.");
  if (p.status === "COMPLETED") throw new AuthError(409, "PROJECT_DONE", "This project is completed. Reopen it to add tasks.");
  return p._id;
}