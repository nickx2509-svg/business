"use client";

import axios from "axios";
import { api, get, post, toFailure } from "../../lib/api/api-client";

export type ColInfo = { key: string; label: string; type: string; on: boolean };
export type TypeInfo = { id: string; label: string; desc: string; scoped: boolean; dateLabel: string | null; statusFilter: boolean; columns: ColInfo[] };
export type Meta = {
  meRole: "ADMIN" | "MANAGER" | "EMPLOYEE"; types: TypeInfo[]; maxRows: number;
  scope: { teams: { id: string; name: string }[]; departments: { id: string; name: string }[]; people: { id: string; name: string }[] };
  statuses: { id: string; label: string }[]; formats: { id: string; label: string }[];
};
export type Preview = { title: string; lines: string[]; columns: { key: string; label: string; type: string }[]; rows: string[][]; total: number; shown: number; tooBig: boolean };
export type HistoryRow = { id: string; by: string; at: string; type: string; format: string; rows: number };
export type ReportBody = {
  type: string; columns: string[]; from?: string; to?: string; status?: string[]; title?: string; tz: string;
  scope?: { teamId?: string; departmentId?: string; personId?: string };
};

/* Errors from the export download arrive as a blob, so they need opening first */
export async function reportError(e: unknown) {
  if (axios.isAxiosError(e) && e.response?.data instanceof Blob) {
    try { return (JSON.parse(await e.response.data.text()).error?.message as string) || "The export failed."; } catch { return "The export failed."; }
  }
  return toFailure(e).message;
}

export const reportApi = {
  meta: () => get<Meta>("/api/reports/meta"),
  preview: (b: ReportBody) => post<Preview>("/api/reports/preview", b),
  history: () => get<{ exports: HistoryRow[] }>("/api/reports/history"),
  async download(b: ReportBody & { format: string }) {
    const res = await api.post("/api/reports/export", b, { responseType: "blob" });
    const name = /filename="([^"]+)"/.exec(String(res.headers["content-disposition"] ?? ""))?.[1] ?? `report.${b.format}`;
    const url = URL.createObjectURL(res.data as Blob);
    const a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return name;
  },
};