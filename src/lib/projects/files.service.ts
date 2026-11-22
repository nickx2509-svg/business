import crypto from "crypto";
import { NextResponse } from "next/server";
import { Types } from "mongoose";
import connectDB from "../../lib/db";
import { AuthError } from "../../lib/auth/auth.errors";
import { limited } from "../../lib/rateLimit";
import ProjectFile from "../../model/projectFile.model";
import { getFile, putFile, removeFile } from "../../lib/tasks/storage";
import { canContribute, canManage, getProject, type PMe } from "./projects.access";
import { inlineAllowed, inspectFile, MAX_BYTES } from "../tasks/file.rules";

const MAX_FILES = 50;
const sid = (v: unknown) => String(v);
const nf = () => new AuthError(404, "NOT_FOUND", "File not found.");

export async function uploadProjectFile(me: PMe, projectId: string, form: FormData) {
  await connectDB();
  if (limited(`pupload:${me.userId}`, 30, 60_000)) throw new AuthError(429, "RATE_LIMITED", "Too many uploads. Wait a minute.");
  const file = form.get("file");
  if (!(file instanceof File)) throw new AuthError(400, "VALIDATION_ERROR", "Choose a file.");
  if (file.size > MAX_BYTES) throw new AuthError(413, "FILE_SIZE", "Files can be up to 10 MB.");

  const p = await getProject(me, projectId);
  if (!canContribute(me, p)) throw new AuthError(403, "FORBIDDEN", "Only people on this project can add material.");
  if ((await ProjectFile.countDocuments({ projectId: p._id, companyId: me.companyId })) >= MAX_FILES) {
    throw new AuthError(409, "TOO_MANY_FILES", `A project can hold up to ${MAX_FILES} files.`);
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const info = inspectFile(file.name, buf); // checks the real file contents
  const key = `argus/${me.companyId}/projects/${sid(p._id)}/${crypto.randomUUID()}.${info.ext}`;
  await putFile(key, buf);
  try {
    const doc = await ProjectFile.create({ companyId: me.companyId, projectId: p._id, name: info.name, ext: info.ext, mime: info.mime, size: buf.length, key, uploadedBy: me.userId });
    return { id: sid(doc._id) };
  } catch (e) {
    await removeFile(key);
    throw e;
  }
}

async function load(me: PMe, projectId: string, fileId: string) {
  if (!Types.ObjectId.isValid(fileId)) throw nf();
  const p = await getProject(me, projectId); // also proves you may see this project
  const f = await ProjectFile.findOne({ _id: fileId, projectId: p._id, companyId: me.companyId });
  if (!f) throw nf();
  return { p, f };
}

export async function downloadProjectFile(me: PMe, projectId: string, fileId: string) {
  await connectDB();
  const { f } = await load(me, projectId, fileId);
  const buf = await getFile(f.key);
  const res = new NextResponse(new Uint8Array(buf), { status: 200 });
  res.headers.set("Content-Type", f.mime);
  res.headers.set("Content-Length", String(buf.length));
  res.headers.set("Content-Disposition", `${inlineAllowed(f.ext) ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(f.name)}`);
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Content-Security-Policy", "default-src 'none'; sandbox");
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}

export async function deleteProjectFile(me: PMe, projectId: string, fileId: string) {
  await connectDB();
  const { p, f } = await load(me, projectId, fileId);
  if (!(canManage(me, p) || sid(f.uploadedBy) === me.userId)) throw new AuthError(403, "FORBIDDEN", "You can only remove your own files.");
  await ProjectFile.deleteOne({ _id: f._id });
  await removeFile(f.key);
  return { removed: true };
}