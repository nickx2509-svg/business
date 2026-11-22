import { AuthError } from "../auth/auth.errors";

export const MAX_BYTES = 10 * 1024 * 1024;
export const MAX_FILES_PER_TASK = 20;

const at = (b: Buffer, off: number, s: string) => b.subarray(off, off + s.length).toString("latin1") === s;
const hex = (b: Buffer, h: string) => b.subarray(0, h.length / 2).toString("hex") === h;
const text = (b: Buffer) => !b.subarray(0, 4096).includes(0);

type Rule = { mime: string; inline: boolean; ok: (b: Buffer) => boolean };
const OFFICE_NEW = (b: Buffer) => hex(b, "504b0304");
const OFFICE_OLD = (b: Buffer) => hex(b, "d0cf11e0");

/* One entry per allowed extension. The stored type comes from here, never from the browser. */
const RULES: Record<string, Rule> = {
  png: { mime: "image/png", inline: true, ok: (b) => hex(b, "89504e47") },
  jpg: { mime: "image/jpeg", inline: true, ok: (b) => hex(b, "ffd8ff") },
  jpeg: { mime: "image/jpeg", inline: true, ok: (b) => hex(b, "ffd8ff") },
  webp: { mime: "image/webp", inline: true, ok: (b) => at(b, 0, "RIFF") && at(b, 8, "WEBP") },
  gif: { mime: "image/gif", inline: true, ok: (b) => at(b, 0, "GIF8") },
  pdf: { mime: "application/pdf", inline: true, ok: (b) => at(b, 0, "%PDF") },
  docx: { mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", inline: false, ok: OFFICE_NEW },
  xlsx: { mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", inline: false, ok: OFFICE_NEW },
  pptx: { mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation", inline: false, ok: OFFICE_NEW },
  doc: { mime: "application/msword", inline: false, ok: OFFICE_OLD },
  xls: { mime: "application/vnd.ms-excel", inline: false, ok: OFFICE_OLD },
  ppt: { mime: "application/vnd.ms-powerpoint", inline: false, ok: OFFICE_OLD },
  txt: { mime: "text/plain", inline: false, ok: text },
  csv: { mime: "text/csv", inline: false, ok: text },
  mp3: { mime: "audio/mpeg", inline: false, ok: (b) => at(b, 0, "ID3") || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0) },
  m4a: { mime: "audio/mp4", inline: false, ok: (b) => at(b, 4, "ftyp") },
  wav: { mime: "audio/wav", inline: false, ok: (b) => at(b, 0, "RIFF") && at(b, 8, "WAVE") },
  ogg: { mime: "audio/ogg", inline: false, ok: (b) => at(b, 0, "OggS") },
  webm: { mime: "audio/webm", inline: false, ok: (b) => hex(b, "1a45dfa3") },
};

export function inspectFile(rawName: string, buf: Buffer) {
  const name = rawName.split(/[\\/]/).pop()!.replace(/[\u0000-\u001f]/g, "").trim().slice(-120) || "file";
  const ext = (name.includes(".") ? name.split(".").pop()! : "").toLowerCase();
  const rule = RULES[ext];
  if (!rule) throw new AuthError(400, "FILE_TYPE", "This file type is not allowed. Use photos, PDF, Word, Excel, PowerPoint, text or audio.");
  if (buf.length === 0) throw new AuthError(400, "FILE_EMPTY", "This file is empty.");
  if (!rule.ok(buf)) throw new AuthError(400, "FILE_CONTENT", "The file does not match its type. It may be damaged.");
  return { name, ext, mime: rule.mime, inline: rule.inline };
}

export const inlineAllowed = (ext: string) => !!RULES[ext]?.inline;