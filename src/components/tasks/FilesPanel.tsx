"use client";

import { useRef, useState } from "react";
import { FileAudio, FileText, Paperclip, Trash2, UploadCloud } from "lucide-react";
import { taskApi, type TaskFile } from "../../hook/useTask";
import { toFailure } from "../../lib/api/api-client";
import { ago, fmtSize } from "./taskUi";

const MAX = 10 * 1024 * 1024;
const ACCEPT = ".png,.jpg,.jpeg,.webp,.gif,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.mp3,.m4a,.wav,.ogg,.webm";

type Props = {
  taskId: string;
  kind: "MATERIAL" | "PROOF";
  title: string;
  hint: string;
  empty: string;
  files: TaskFile[];
  canUpload: boolean;
  onChanged: () => void;
  notify: (m: string) => void;
};

export default function FilesPanel({ taskId, kind, title, hint, empty, files, canUpload, onChanged, notify }: Props) {
  const list = files.filter((f) => f.kind === kind);
  const pick = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [confirm, setConfirm] = useState<string | null>(null);

  const upload = async (picked: FileList | File[]) => {
    setBusy(true);
    for (const f of Array.from(picked)) {
      if (f.size > MAX) { notify(`“${f.name}” is larger than 10 MB.`); continue; }
      try { await taskApi.upload(taskId, kind, f); }
      catch (e) { notify(toFailure(e).message); }
    }
    setBusy(false);
    onChanged();
  };

  const remove = async (id: string) => {
    try { await taskApi.removeFile(taskId, id); setConfirm(null); onChanged(); }
    catch (e) { notify(toFailure(e).message); }
  };

  return (
    <section>
      <div className="mb-3 flex items-baseline gap-3">
        <h3 className="text-[19px] font-semibold text-fg">{title}</h3>
        <span className="text-[15px] text-fg-muted">{list.length}</span>
      </div>
      <p className="-mt-1 mb-3 text-[15px] text-fg-muted">{hint}</p>

      {list.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-[15px] text-fg-muted">{empty}</p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {list.map((f) => {
            const url = taskApi.fileUrl(taskId, f.id);
            const img = f.mime.startsWith("image/");
            return (
              <li key={f.id} className="flex items-center gap-4 px-4 py-3">
                {img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={url} alt="" className="h-14 w-14 shrink-0 rounded-lg border border-line object-cover" />
                ) : (
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-[var(--tab-bg)] text-[#7F7A69]">
                    {f.mime.startsWith("audio/") ? <FileAudio size={24} strokeWidth={1.5} /> : <FileText size={24} strokeWidth={1.5} />}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <a href={url} target="_blank" rel="noopener noreferrer" className="block truncate text-[16px] font-medium text-fg hover:underline">{f.name}</a>
                  <span className="block text-[14px] text-fg-muted">{fmtSize(f.size)} · {f.by} · {ago(f.at)}</span>
                </span>
                {f.canDelete && (confirm === f.id ? (
                  <span className="flex items-center gap-1.5">
                    <button type="button" onClick={() => setConfirm(null)} className="h-9 rounded-lg px-3 text-[14px] text-fg-secondary hover:bg-hover">Keep</button>
                    <button type="button" onClick={() => remove(f.id)} className="h-9 rounded-lg bg-danger px-3 text-[14px] font-medium text-app">Remove</button>
                  </span>
                ) : (
                  <button type="button" onClick={() => setConfirm(f.id)} aria-label={`Remove ${f.name}`} className="flex h-9 w-9 items-center justify-center rounded-lg text-fg-muted hover:bg-hover hover:text-fg"><Trash2 size={17} strokeWidth={1.6} /></button>
                ))}
              </li>
            );
          })}
        </ul>
      )}

      {canUpload && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files); }}
          className={`mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-dashed px-4 py-4 transition-colors duration-100 ${drag ? "border-fg bg-hover" : "border-line-strong"}`}>
          <UploadCloud size={22} strokeWidth={1.4} className="text-fg-muted" />
          <span className="min-w-0 flex-1 text-[15px] text-fg-secondary">Drop files here. Photos, PDF, Word, Excel, audio. Up to 10 MB each.</span>
          <button type="button" disabled={busy} onClick={() => pick.current?.click()} className="flex h-10 items-center gap-2 rounded-lg border border-line-strong px-4 text-[15px] text-fg hover:bg-hover disabled:opacity-50">
            <Paperclip size={16} strokeWidth={1.7} /> {busy ? "Uploading…" : "Choose files"}
          </button>
          <input ref={pick} type="file" multiple accept={ACCEPT} className="hidden" onChange={(e) => { if (e.target.files) upload(e.target.files); e.target.value = ""; }} />
        </div>
      )}
    </section>
  );
}