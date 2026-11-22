import crypto from "crypto";
import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { getTask, type Me } from "./tasks.service";
import { perms, DONE } from "./tasks.rules";
import { MAX_BYTES, MAX_FILES_PER_TASK, inspectFile, inlineAllowed } from "./file.rules";
import { getFile, putFile, removeFile } from "./storage";
import { AuthError } from "../auth/auth.errors";
import connectDB from "../db";
import { limited } from "../rateLimit";
import taskFileModel from "../../model/taskFile.model";
import taskEvent from "../../model/taskEvent";

const sid = (v: unknown) => String(v);
const nf = () => new AuthError(404, "NOT_FOUND", "File not found.");

export async function uploadFile(me: Me, taskId: string, form: FormData) {
  await connectDB();
  if (limited(`upload:${me.userId}`, 30, 60_000)) throw new AuthError(429, "RATE_LIMITED", "Too many uploads. Wait a minute.");

  const kind = form.get("kind");
  const file = form.get("file");
  if (kind !== "MATERIAL" && kind !== "PROOF") throw new AuthError(400, "VALIDATION_ERROR", "Invalid file kind.");
  if (!(file instanceof File)) throw new AuthError(400, "VALIDATION_ERROR", "Choose a file.");
  if (file.size > MAX_BYTES) throw new AuthError(413, "FILE_SIZE", "Files can be up to 10 MB.");

  const task = await getTask(me, taskId);
  const p = perms(me, task);
  if (kind === "MATERIAL" && !p.addMaterial) throw new AuthError(403, "FORBIDDEN", "You cannot add work material to this task.");
  if (kind === "PROOF" && !p.addProof) throw new AuthError(403, "FORBIDDEN", "Proof can only be added by the assignee while the work is in progress.");
  if ((await taskFileModel.countDocuments({ taskId: task._id, companyId: me.companyId })) >= MAX_FILES_PER_TASK) {
    throw new AuthError(409, "TOO_MANY_FILES", `A task can hold up to ${MAX_FILES_PER_TASK} files.`);
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const info = inspectFile(file.name, buf);
  const key = `argus/${me.companyId}/${sid(task._id)}/${crypto.randomUUID()}.${info.ext}`;

  await putFile(key, buf);
  try {
    const doc = await taskFileModel.create({
      companyId: me.companyId, taskId: task._id, kind, name: info.name, ext: info.ext, mime: info.mime,
      size: buf.length, key, uploadedBy: me.userId,
    });
    await taskEvent.create({
      companyId: me.companyId, taskId: task._id, kind: "EVENT", actorId: me.userId,
      text: `added ${kind === "PROOF" ? "proof" : "work material"}: ${info.name}`,
    });
    return { id: sid(doc._id) };
  } catch (e) {
    await removeFile(key); // no stray file without a record
    throw e;
  }
}

async function loadFile(me: Me, taskId: string, fileId: string) {
  if (!Types.ObjectId.isValid(fileId)) throw nf();
  const task = await getTask(me, taskId); // also proves you may see this task
  const f = await taskFileModel.findOne({ _id: fileId, taskId: task._id, companyId: me.companyId });
  if (!f) throw nf();
  return { task, f };
}

/* Streams the file through the server, so the storage address never reaches the browser */
export async function downloadFile(me: Me, taskId: string, fileId: string) {
  await connectDB();
  const { f } = await loadFile(me, taskId, fileId);
  const buf = await getFile(f.key);
  const inline = inlineAllowed(f.ext);
  const res = new NextResponse(new Uint8Array(buf), { status: 200 });
  res.headers.set("Content-Type", f.mime);
  res.headers.set("Content-Length", String(buf.length));
  res.headers.set("Content-Disposition", `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(f.name)}`);
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Content-Security-Policy", "default-src 'none'; sandbox");
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}

export function canDeleteFile(me: Me, taskStatus: string, f: { kind: string; locked?: boolean; uploadedBy: unknown }) {
  if (DONE.includes(taskStatus as never)) return false; // finished work keeps its record
  if (f.kind === "PROOF") return !f.locked && sid(f.uploadedBy) === me.userId;
  return me.role === "ADMIN" || sid(f.uploadedBy) === me.userId;
}

export async function deleteFile(me: Me, taskId: string, fileId: string) {
  await connectDB();
  const { task, f } = await loadFile(me, taskId, fileId);
  if (!canDeleteFile(me, task.status, f)) throw new AuthError(403, "FORBIDDEN", "This file cannot be removed.");
  await taskFileModel.deleteOne({ _id: f._id });
  await removeFile(f.key);
  await taskEvent.create({ companyId: me.companyId, taskId: task._id, kind: "EVENT", actorId: me.userId, text: `removed a file: ${f.name}` });
  return { removed: true };
}