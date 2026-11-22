import { PEOPLE, type Person, type Role } from "../team/teamData";

export const ME = "p1";

export type MeetingKind = "meeting" | "huddle" | "verification";
export type ActionItem = { id: string; text: string; assigneeId: string };

export type Meeting = {
  id: string;
  code: string;
  title: string;
  kind: MeetingKind;
  hostId: string;
  startAt: number;
  durationMin: number;
  invitedIds: string[];
  taskId?: string;
  agenda: string;
  endedAt?: number;
  notes?: string;
  actions?: ActionItem[];
  attended?: string[];
  outcome?: string;
};

export type MeetingStatus = "live" | "upcoming" | "ended";

export const KIND_LABEL: Record<MeetingKind, string> = {
  meeting: "Meeting",
  huddle: "Huddle",
  verification: "Verification review",
};

export function statusOf(m: Meeting, now: number): MeetingStatus {
  if (m.endedAt) return "ended";
  if (now >= m.startAt + m.durationMin * 60000) return "ended";
  if (now >= m.startAt) return "live";
  return "upcoming";
}

/* Demo codes. Real codes must come from the server using a secure random source. */
const LETTERS = "abcdefghjkmnpqrstuvwxyz";
const rnd = (n: number) =>
  Array.from({ length: n }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join("");
export const makeCode = () => `${rnd(3)}-${rnd(4)}-${rnd(3)}`;

export function peopleFor(userName: string, userEmail: string, role: string | null | undefined): Person[] {
  const r: Role = role === "ADMIN" || role === "MANAGER" ? role : "EMPLOYEE";
  return PEOPLE.map((p) => (p.id === ME ? { ...p, name: userName, email: userEmail, role: r } : p));
}

export const firstName = (n: string) => n.trim().split(/\s+/)[0];

/* ---------- time ---------- */
const startOfDay = (ts: number) => {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
export const clock = (ts: number) =>
  new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(ts);

export function dayLabel(ts: number, now: number) {
  const diff = Math.round((startOfDay(ts) - startOfDay(now)) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "short" }).format(ts);
}

export function startsIn(ts: number, now: number) {
  const m = Math.max(0, Math.round((ts - now) / 60000));
  if (m < 1) return "now";
  if (m < 60) return `in ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `in ${h} h`;
  return `in ${Math.floor(h / 24)} d`;
}

export const mmss = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/* ---------- demo data + a small session store so new meetings survive page changes ---------- */
const KEY = "argus-meetings";

function loadExtra(): Meeting[] {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || "[]") as Meeting[];
  } catch {
    return [];
  }
}

export function addMeeting(m: Meeting) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify([...loadExtra().filter((x) => x.id !== m.id), m]));
  } catch {}
}

function seed(now: number): Meeting[] {
  const min = 60000;
  return [
    {
      id: "mt-huddle", code: "fac-daily-hud", title: "Facilities daily huddle", kind: "huddle", hostId: "p2",
      startAt: now - 10 * min, durationMin: 15, invitedIds: ["p1", "p2", "p3", "p5"],
      agenda: "Today's site assignments and blockers.",
    },
    {
      id: "mt-verify", code: "ver-482a-qkz", title: "Verify: Monthly safety check", kind: "verification", hostId: "p1",
      startAt: now + 45 * min, durationMin: 30, invitedIds: ["p1", "p2"], taskId: "t-482",
      agenda: "Review the submitted photos together and decide.",
    },
    {
      id: "mt-review", code: "mon-revw-hty", title: "Monthly review", kind: "meeting", hostId: "p6",
      startAt: now + 26 * 60 * min, durationMin: 60, invitedIds: ["p1", "p2", "p6", "p7"],
      agenda: "Team numbers, overdue work and next month's priorities.",
    },
    {
      id: "mt-audit", code: "aud-prep-xcv", title: "Audit prep", kind: "meeting", hostId: "p7",
      startAt: now + 72 * 60 * min, durationMin: 45, invitedIds: ["p1", "p7", "p3"],
      agenda: "Photo collection status and auditor questions.",
    },
    {
      id: "mt-past1", code: "wee-ksyn-cpq", title: "Weekly ops sync", kind: "meeting", hostId: "p2",
      startAt: now - 48 * 60 * min, durationMin: 40, endedAt: now - 48 * 60 * min + 38 * min,
      invitedIds: ["p1", "p2", "p3", "p5"], attended: ["p1", "p2", "p3"], agenda: "",
      notes: "Lift service is moved to next week. Lobby bulbs still waiting for stock.",
      actions: [
        { id: "a1", text: "Confirm lift service date with the vendor", assigneeId: "p2" },
        { id: "a2", text: "Order lobby bulbs", assigneeId: "p5" },
      ],
    },
    {
      id: "mt-past2", code: "ver-471b-mnd", title: "Verify: Vendor invoice reconciliation", kind: "verification", hostId: "p6",
      startAt: now - 26 * 60 * min, durationMin: 20, endedAt: now - 26 * 60 * min + 14 * min,
      invitedIds: ["p1", "p4", "p6"], attended: ["p1", "p4", "p6"], taskId: "t-471", agenda: "",
      notes: "Totals match the statement. One duplicate line removed.",
      outcome: "Verified: Vendor invoice reconciliation", actions: [],
    },
  ];
}

export function allMeetings(now: number): Meeting[] {
  const extra = loadExtra();
  const ids = new Set(extra.map((m) => m.id));
  return [...seed(now).filter((m) => !ids.has(m.id)), ...extra];
}

export const findMeeting = (now: number, id: string) => allMeetings(now).find((m) => m.id === id);