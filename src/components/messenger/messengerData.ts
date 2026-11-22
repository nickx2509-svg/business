import { DEPARTMENTS, TEAMS, type Person } from "../team/teamData";

export type Attachment = { name: string; size: number };

export type Msg = {
  id: string;
  from: string; // person id
  text: string;
  at: number; // timestamp
  edited?: boolean;
  deleted?: boolean;
  reactions: Record<string, string[]>; // emoji -> person ids
  replyTo?: string;
  files?: Attachment[];
  ack?: { required: boolean; by: string[] }; // broadcasts only
};

export type ConvKind = "dm" | "group" | "broadcast";

export type Conv = {
  id: string;
  kind: ConvKind;
  name: string;
  topic: string;
  memberIds: string[];
  createdBy: string;
  muted: boolean;
  pinned: boolean;
  unread: number;
  msgs: Msg[];
};

export const ME = "p1"; // replaced by the signed-in user's data on load
export const EMOJI = ["👍", "✅", "👀"] as const;

/* ---------- small helpers ---------- */
export const nameOf = (people: Person[], id: string) => people.find((p) => p.id === id)?.name ?? "Unknown";
export const firstName = (n: string) => n.trim().split(/\s+/)[0];
export const dmOther = (c: Conv) => c.memberIds.find((id) => id !== ME);
export const convTitle = (c: Conv, people: Person[]) =>
  c.kind === "dm" ? nameOf(people, dmOther(c) ?? "") : c.name;
export const lastAt = (c: Conv) => (c.msgs.length ? c.msgs[c.msgs.length - 1].at : 0);

export function previewOf(c: Conv, people: Person[]) {
  const last = c.msgs[c.msgs.length - 1];
  if (!last) return "No messages yet";
  if (last.deleted) return "Message deleted";
  const text = last.text || (last.files?.length ? `${last.files.length} attachment` : "");
  if (c.kind === "dm" && last.from !== ME) return text;
  const who = last.from === ME ? "You" : firstName(nameOf(people, last.from));
  return `${who}: ${text}`;
}

/* ---------- time ---------- */
const startOfDay = (ts: number) => {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
export const clock = (ts: number) =>
  new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(ts);

export function dayLabel(ts: number, now: number) {
  const diff = Math.round((startOfDay(now) - startOfDay(ts)) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "short" }).format(ts);
}

export function shortAgo(ts: number, now: number) {
  const s = Math.max(0, Math.floor((now - ts) / 1000));
  if (s < 60) return "now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.round((startOfDay(now) - startOfDay(ts)) / 86400000);
  if (d === 1) return "Yesterday";
  return new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" }).format(ts);
}

/* ---------- broadcast audiences ---------- */
export function audienceOf(key: string, people: Person[]) {
  if (key === "managers") {
    return { label: "Managers", desc: "All managers and admins", memberIds: people.filter((p) => p.role !== "EMPLOYEE").map((p) => p.id) };
  }
  if (key.startsWith("dept:")) {
    const d = DEPARTMENTS.find((x) => x.id === key.slice(5));
    return { label: d?.name ?? "Department", desc: `Everyone in ${d?.name ?? "this department"}`, memberIds: people.filter((p) => p.departmentId === d?.id).map((p) => p.id) };
  }
  if (key.startsWith("team:")) {
    const t = TEAMS.find((x) => x.id === key.slice(5));
    return { label: t?.name ?? "Team", desc: `Members of ${t?.name ?? "this team"}`, memberIds: t?.memberIds ?? [] };
  }
  return { label: "Everyone", desc: "Everyone in the workspace", memberIds: people.map((p) => p.id) };
}
export const broadcastId = (key: string) => `b-${key}`;

export const newDm = (personId: string): Conv => ({
  id: `dm-${personId}`,
  kind: "dm",
  name: "",
  topic: "",
  memberIds: [ME, personId],
  createdBy: ME,
  muted: false,
  pinned: false,
  unread: 0,
  msgs: [],
});

/* ---------- demo data (built in the browser so the times are real) ---------- */
export function seedConvs(now: number, people: Person[]): Conv[] {
  let n = 0;
  const m = (from: string, text: string, ago: number, extra: Partial<Msg> = {}): Msg => ({
    id: `m${++n}`,
    from,
    text,
    at: now - ago * 60000,
    reactions: {},
    ...extra,
  });
  const base = { muted: false, pinned: false, topic: "", createdBy: ME };

  return [
    {
      ...base,
      id: "b-all",
      kind: "broadcast",
      name: "Everyone",
      memberIds: audienceOf("all", people).memberIds,
      unread: 1,
      msgs: [
        m("p7", "Safety audit this Friday. Please have your site photos uploaded by Thursday evening.", 1500, { ack: { required: true, by: ["p2", "p3"] } }),
        m("p6", "Holiday schedule for next week is now published. Check the shared calendar.", 60, { ack: { required: true, by: ["p2"] } }),
      ],
    },
    {
      ...base,
      id: "b-managers",
      kind: "broadcast",
      name: "Managers",
      memberIds: audienceOf("managers", people).memberIds,
      unread: 0,
      msgs: [
        m("p1", "Monthly review moved to Thursday, 4 pm. Please bring your team numbers.", 1600, { ack: { required: true, by: ["p2", "p6"] } }),
        m("p2", "Noted, thank you.", 1590),
      ],
    },
    {
      ...base,
      id: "g-fac",
      kind: "group",
      name: "Facilities crew",
      topic: "Daily site work and handovers",
      createdBy: "p2",
      pinned: true,
      memberIds: ["p1", "p2", "p3", "p5"],
      unread: 2,
      msgs: [
        m("p2", "Morning all. Generator room inspection is today. Naman, you have it.", 300),
        m("p3", "On it. Heading there after the lift check.", 290, { reactions: { "👍": ["p2", "p1"] } }),
        m("p1", "Please add photos of the panel when you submit the proof.", 280),
        m("p5", "I can cover the lobby bulbs tomorrow.", 30),
        m("p3", "Generator room is done, uploading proof now.", 25),
      ],
    },
    {
      ...base,
      id: "g-aud",
      kind: "group",
      name: "Audit prep",
      topic: "Quarterly audit preparation",
      createdBy: "p7",
      memberIds: ["p1", "p7", "p3"],
      unread: 0,
      msgs: [
        m("p7", "Auditor visit is confirmed for the 20th.", 2900),
        m("p1", "Thanks Sana. Naman, please start collecting the photos.", 2890),
      ],
    },
    {
      ...base,
      id: "dm-p2",
      kind: "dm",
      name: "",
      memberIds: ["p1", "p2"],
      unread: 1,
      msgs: [
        m("p1", "Did the safety check proof go in?", 40),
        m("p2", "Yes, submitted a few minutes ago.", 20),
        m("p2", "Can you check the generator photos?", 2),
      ],
    },
    {
      ...base,
      id: "dm-p3",
      kind: "dm",
      name: "",
      memberIds: ["p1", "p3"],
      unread: 0,
      msgs: [
        m("p1", "Can you share the revised timing?", 1530),
        m("p3", "Sent it on the task.", 1510),
        m("p1", "Perfect.", 1505),
        m("p3", "Thanks, that works.", 1500),
      ],
    },
    {
      ...base,
      id: "dm-p4",
      kind: "dm",
      name: "",
      memberIds: ["p1", "p4"],
      unread: 0,
      msgs: [m("p4", "Invoice file uploaded to the task.", 3000), m("p1", "Seen, will verify today.", 2990)],
    },
  ];
}