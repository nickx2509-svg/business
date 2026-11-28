import { publish } from "../../realtime/publish";

/* Tells everyone in a meeting that something changed. A lost event never breaks the action itself. */
export const tell = (ids: unknown[], id: string, kind: string, extra: Record<string, unknown> = {}) =>
  publish(Array.from(new Set(ids.map(String))), "meeting:update", { id, kind, ...extra }).catch(() => undefined);

export const tellNotes = (ids: unknown[], id: string, notes: string) =>
  publish(Array.from(new Set(ids.map(String))), "meeting:notes", { id, notes }).catch(() => undefined);