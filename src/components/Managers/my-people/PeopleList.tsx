"use client";

import React, { useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  Users,
  Building2,
  Mail,
  Hash,
  ShieldCheck,
  TrendingUp,
  MapPin,
  Monitor,
  Calendar,
} from "lucide-react";

/* ── types ── */
interface Team {
  id: string;
  name: string;
}
interface Project {
  id: string;
  title: string;
}

interface Person {
  id: string;
  name: string;
  email: string;
  role: string;
  globalJobTitle: string;
  employeeId: string;
  department: string;
  teams: (string | Team)[];
  projects: (string | Project)[];
  employmentType?: string;
  workMode?: string;
  location?: string;
  joinedAt: string;
  status: string;
  executionHealth: string;
  lastActive: string;
  workload: number;
  productivity: number;
  quality: number;
  totalTasks: number;
  completedTasks: number;
  pendingReview: number;
  focusToday: string;
  currentTask: string;
  currentProject?: string;
  managers?: { name: string }[];
}

interface Props {
  search: string;
  team: string;
  project: string;
  status: string;
  activity: string;
  sort: string;
  people: Person[];
  onSelectPerson?: (p: Person) => void;
}

/* ── colour helpers ── */
function pctColor(v: number) {
  if (v >= 75)
    return {
      color: "rgba(115,210,159,0.62)",
      bg: "rgba(115,210,159,0.04)",
      border: "rgba(115,210,159,0.10)",
    };
  if (v >= 50)
    return {
      color: "rgba(240,184,90,0.62)",
      bg: "rgba(240,184,90,0.04)",
      border: "rgba(240,184,90,0.10)",
    };
  return {
    color: "rgba(224,120,120,0.58)",
    bg: "rgba(224,120,120,0.04)",
    border: "rgba(224,120,120,0.10)",
  };
}
function pendingColor(v: number) {
  if (v === 0)
    return {
      color: "rgba(115,210,159,0.55)",
      bg: "rgba(115,210,159,0.035)",
      border: "rgba(115,210,159,0.08)",
    };
  if (v <= 3)
    return {
      color: "rgba(240,184,90,0.55)",
      bg: "rgba(240,184,90,0.035)",
      border: "rgba(240,184,90,0.08)",
    };
  return {
    color: "rgba(224,120,120,0.55)",
    bg: "rgba(224,120,120,0.035)",
    border: "rgba(224,120,120,0.08)",
  };
}
function neutralPill() {
  return {
    color: "#545048",
    bg: "rgba(255,255,255,0.02)",
    border: "rgba(255,255,255,0.055)",
  };
}
function focusPill() {
  return {
    color: "rgba(109,210,210,0.55)",
    bg: "rgba(109,210,210,0.04)",
    border: "rgba(109,210,210,0.10)",
  };
}
function workloadBarColor(v: number) {
  if (v >= 85) return "rgba(224,120,120,0.55)";
  if (v >= 65) return "rgba(240,184,90,0.50)";
  return "rgba(115,210,159,0.50)";
}
function healthCfg(h: string) {
  switch (h) {
    case "Healthy":
      return {
        color: "rgba(115,210,159,0.58)",
        bg: "rgba(115,210,159,0.05)",
        border: "rgba(115,210,159,0.11)",
        dot: "#73D29F",
      };
    case "Watch":
      return {
        color: "rgba(240,184,90,0.58)",
        bg: "rgba(240,184,90,0.05)",
        border: "rgba(240,184,90,0.11)",
        dot: "#F0B85A",
      };
    default:
      return {
        color: "rgba(224,120,120,0.55)",
        bg: "rgba(224,120,120,0.05)",
        border: "rgba(224,120,120,0.10)",
        dot: "#E07878",
      };
  }
}
function statusCfg(s: string) {
  switch (s) {
    case "ACTIVE":
      return { dot: "rgba(115,210,159,0.70)", color: "rgba(115,210,159,0.52)" };
    case "BUSY":
      return { dot: "rgba(240,184,90,0.70)", color: "rgba(240,184,90,0.52)" };
    case "AWAY":
      return { dot: "rgba(232,180,120,0.65)", color: "rgba(232,180,120,0.48)" };
    default:
      return { dot: "#38352F", color: "#38352F" };
  }
}
function getInitials(name: string) {
  return name
    .trim()
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
const AV_PALETTE = [
  {
    bg: "rgba(109,178,248,0.09)",
    border: "rgba(109,178,248,0.20)",
    text: "rgba(109,178,248,0.72)",
  },
  {
    bg: "rgba(185,150,255,0.09)",
    border: "rgba(185,150,255,0.20)",
    text: "rgba(185,150,255,0.72)",
  },
  {
    bg: "rgba(115,210,159,0.09)",
    border: "rgba(115,210,159,0.20)",
    text: "rgba(115,210,159,0.72)",
  },
  {
    bg: "rgba(240,184,90,0.09)",
    border: "rgba(240,184,90,0.20)",
    text: "rgba(240,184,90,0.72)",
  },
  {
    bg: "rgba(232,120,120,0.09)",
    border: "rgba(232,120,120,0.20)",
    text: "rgba(232,120,120,0.68)",
  },
  {
    bg: "rgba(109,210,210,0.09)",
    border: "rgba(109,210,210,0.20)",
    text: "rgba(109,210,210,0.72)",
  },
  {
    bg: "rgba(184,155,114,0.09)",
    border: "rgba(184,155,114,0.20)",
    text: "rgba(184,155,114,0.72)",
  },
  {
    bg: "rgba(154,150,176,0.09)",
    border: "rgba(154,150,176,0.20)",
    text: "rgba(154,150,176,0.68)",
  },
];
function avPalette(name: string) {
  let n = 0;
  for (let i = 0; i < name.length; i++) n += name.charCodeAt(i);
  return AV_PALETTE[n % AV_PALETTE.length];
}
const DEPT_MAP: Record<string, { bg: string; border: string; text: string }> = {
  Engineering: {
    bg: "rgba(109,178,248,0.05)",
    border: "rgba(109,178,248,0.12)",
    text: "rgba(109,178,248,0.58)",
  },
  Design: {
    bg: "rgba(185,150,255,0.05)",
    border: "rgba(185,150,255,0.12)",
    text: "rgba(185,150,255,0.58)",
  },
  "Quality Assurance": {
    bg: "rgba(109,210,210,0.05)",
    border: "rgba(109,210,210,0.12)",
    text: "rgba(109,210,210,0.58)",
  },
  Operations: {
    bg: "rgba(240,184,90,0.05)",
    border: "rgba(240,184,90,0.12)",
    text: "rgba(240,184,90,0.58)",
  },
  Marketing: {
    bg: "rgba(232,180,120,0.05)",
    border: "rgba(232,180,120,0.12)",
    text: "rgba(232,180,120,0.58)",
  },
  Finance: {
    bg: "rgba(115,210,159,0.05)",
    border: "rgba(115,210,159,0.12)",
    text: "rgba(115,210,159,0.58)",
  },
  HR: {
    bg: "rgba(184,155,114,0.05)",
    border: "rgba(184,155,114,0.12)",
    text: "rgba(184,155,114,0.58)",
  },
};
function deptStyle(dept: string) {
  return (
    DEPT_MAP[dept] ?? {
      bg: "rgba(154,150,176,0.05)",
      border: "rgba(154,150,176,0.12)",
      text: "rgba(154,150,176,0.58)",
    }
  );
}

/* ── helpers for flexible data shapes ── */
function teamName(t: string | Team): string {
  return typeof t === "string" ? t : t.name;
}
function teamKey(t: string | Team): string {
  return typeof t === "string" ? t : t.id;
}
function projName(p: string | Project): string {
  return typeof p === "string" ? p : p.title;
}
function projKey(p: string | Project): string {
  return typeof p === "string" ? p : p.id;
}

/* ── metric pill ── */
function Pill({
  icon,
  label,
  value,
  col,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  col: { color: string; bg: string; border: string };
}) {
  return (
    <div
      className="flex flex-col gap-1.5 px-3 py-2.5 rounded-[9px]"
      style={{ background: col.bg, border: `1px solid ${col.border}` }}
    >
      <div className="flex items-center gap-1.5">
        <span style={{ color: col.color }}>{icon}</span>
        <p className="font-sans text-[8.5px] font-semibold uppercase tracking-[0.07em] text-[#3C3936] leading-none whitespace-nowrap">
          {label}
        </p>
      </div>
      <p
        className="font-heading text-[15px] font-semibold leading-none"
        style={{ color: col.color }}
      >
        {value}
      </p>
    </div>
  );
}

/* ── stat item ── */
function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="font-sans text-[8.5px] font-semibold uppercase tracking-[0.07em] text-[#38352F]">
        {label}
      </p>
      <p className="font-sans text-[11.5px] font-medium text-[#7A7570]">
        {value}
      </p>
    </div>
  );
}

/* ── small tag ── */
function Tag({
  icon,
  label,
  col,
}: {
  icon?: React.ReactNode;
  label: string;
  col?: { bg: string; border: string; text: string };
}) {
  const c = col ?? {
    bg: "rgba(255,255,255,0.03)",
    border: "rgba(255,255,255,0.06)",
    text: "#50504A",
  };
  return (
    <span
      className="flex items-center gap-1 px-2 py-0.5 rounded-[5px] font-sans text-[9.5px] font-medium"
      style={{
        background: c.bg,
        border: `1px solid ${c.border}`,
        color: c.text,
      }}
    >
      {icon}
      {label}
    </span>
  );
}

/* ── single person row ── */
function PersonRow({
  person,
  onClick,
}: {
  person: Person;
  onClick?: () => void;
}) {
  const [hov, setHov] = useState(false);
  const hc = healthCfg(person.executionHealth);
  const sc = statusCfg(person.status);
  const av = avPalette(person.name);
  const ds = deptStyle(person.department);
  const wlC = workloadBarColor(person.workload);
  const cr =
    person.totalTasks > 0
      ? Math.round((person.completedTasks / person.totalTasks) * 100)
      : 0;

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      className="cursor-pointer rounded-[16px] transition-all duration-[180ms] ease-out"
      style={{
        background: hov ? "#1E1E1B" : "#1A1A18",
        border: `1px solid ${hov ? "#2C2A27" : "#232320"}`,
        padding: "20px 22px",
      }}
    >
      {/* ── ROW 1: identity ── */}
      <div className="flex items-start justify-between gap-4 mb-5">
        <div className="flex items-start gap-3.5 min-w-0">
          {/* avatar */}
          <div
            className="w-[42px] h-[42px] rounded-full flex items-center justify-center font-heading text-[13px] font-semibold flex-shrink-0"
            style={{
              background: av.bg,
              border: `1.5px solid ${av.border}`,
              color: av.text,
            }}
          >
            {getInitials(person.name)}
          </div>

          {/* name block */}
          <div className="min-w-0 flex-1">
            {/* name + status */}
            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
              <h3 className="font-heading text-[14px] font-semibold text-[#DEDAD5] leading-tight">
                {person.name}
              </h3>
              <div className="flex items-center gap-1">
                <span
                  className="w-[5px] h-[5px] rounded-full"
                  style={{ background: sc.dot }}
                />
                <span
                  className="font-sans text-[9.5px] font-medium"
                  style={{ color: sc.color }}
                >
                  {person.status}
                </span>
              </div>
            </div>

            {/* job title */}
            <p className="font-sans text-[11.5px] text-[#4A4642] mb-3">
              {person.globalJobTitle}
            </p>

            {/* dept + teams + projects */}
            <div className="flex flex-wrap items-center gap-1.5">
              {person.department && (
                <Tag
                  icon={<Building2 size={8} />}
                  label={person.department}
                  col={ds}
                />
              )}

              {person.teams?.slice(0, 2).map((t) => (
                <Tag
                  key={teamKey(t)}
                  icon={<Users size={7} />}
                  label={teamName(t)}
                />
              ))}
              {(person.teams?.length ?? 0) > 2 && (
                <span className="font-sans text-[9.5px] text-[#42403C]">
                  +{person.teams.length - 2}
                </span>
              )}

              {person.projects?.slice(0, 2).map((p) => (
                <Tag
                  key={projKey(p)}
                  icon={<Briefcase size={7} />}
                  label={projName(p)}
                />
              ))}
              {(person.projects?.length ?? 0) > 2 && (
                <span className="font-sans text-[9.5px] text-[#42403C]">
                  +{person.projects.length - 2}
                </span>
              )}
            </div>

            {/* meta: email + id + location + workMode */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2.5">
              <div className="flex items-center gap-1">
                <Mail size={9} className="text-[#38352F]" />
                <span className="font-mono text-[9.5px] text-[#46433F]">
                  {person.email}
                </span>
              </div>
              <span className="w-[2px] h-[2px] rounded-full bg-[#36332F]" />
              <div className="flex items-center gap-1">
                <Hash size={9} className="text-[#38352F]" />
                <span className="font-mono text-[9.5px] text-[#46433F]">
                  {person.employeeId}
                </span>
              </div>
              {person.location && (
                <>
                  <span className="w-[2px] h-[2px] rounded-full bg-[#36332F]" />
                  <div className="flex items-center gap-1">
                    <MapPin size={9} className="text-[#38352F]" />
                    <span className="font-sans text-[9.5px] text-[#46433F]">
                      {person.location}
                    </span>
                  </div>
                </>
              )}
              {person.workMode && (
                <>
                  <span className="w-[2px] h-[2px] rounded-full bg-[#36332F]" />
                  <div className="flex items-center gap-1">
                    <Monitor size={9} className="text-[#38352F]" />
                    <span className="font-sans text-[9.5px] text-[#46433F]">
                      {person.workMode}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* health badge */}
        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full"
            style={{ background: hc.bg, border: `1px solid ${hc.border}` }}
          >
            <span
              className="w-[4px] h-[4px] rounded-full"
              style={{ background: hc.dot }}
            />
            <span
              className="font-sans text-[9px] font-semibold"
              style={{ color: hc.color }}
            >
              {person.executionHealth}
            </span>
          </div>
          <span className="font-sans text-[9.5px] text-[#40403C]">
            {person.lastActive}
          </span>
        </div>
      </div>

      {/* ── WORKLOAD BAR ── */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1.5">
          <p className="font-sans text-[8.5px] font-semibold uppercase tracking-[0.07em] text-[#38352F]">
            Workload
          </p>
          <p
            className="font-mono text-[9.5px] font-semibold"
            style={{ color: wlC }}
          >
            {person.workload}%
          </p>
        </div>
        <div
          className="h-[2px] rounded-full"
          style={{ background: "rgba(255,255,255,0.04)" }}
        >
          <div
            className="h-full rounded-full transition-all duration-[300ms]"
            style={{ width: `${person.workload}%`, background: wlC }}
          />
        </div>
      </div>

      {/* ── METRIC PILLS ── */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 mb-4">
        <Pill
          icon={<Briefcase size={9} />}
          label="Tasks"
          value={person.totalTasks}
          col={neutralPill()}
        />
        <Pill
          icon={<CheckCircle2 size={9} />}
          label="Done"
          value={`${cr}%`}
          col={pctColor(cr)}
        />
        <Pill
          icon={<TrendingUp size={9} />}
          label="Productive"
          value={`${person.productivity}%`}
          col={pctColor(person.productivity)}
        />
        <Pill
          icon={<ShieldCheck size={9} />}
          label="Quality"
          value={`${person.quality}%`}
          col={pctColor(person.quality)}
        />
        <Pill
          icon={<AlertTriangle size={9} />}
          label="Pending"
          value={person.pendingReview}
          col={pendingColor(person.pendingReview)}
        />
        <Pill
          icon={<Clock3 size={9} />}
          label="Focus"
          value={person.focusToday}
          col={focusPill()}
        />
      </div>

      {/* ── DIVIDER ── */}
      <div className="h-[1px] mb-3.5" style={{ background: "#1E1E1C" }} />

      {/* ── BOTTOM: current task + meta ── */}
      <div className="flex items-start justify-between gap-6 flex-wrap">
        <div className="min-w-0 flex-1">
          <p className="font-sans text-[8.5px] font-semibold uppercase tracking-[0.07em] text-[#36332F] mb-1">
            Current Task
          </p>
          <p className="font-sans text-[11.5px] text-[#7A7570] truncate leading-snug">
            {person.currentTask || "—"}
          </p>
          {person.currentProject && (
            <p className="font-sans text-[10px] text-[#4E4A46] mt-0.5 truncate">
              {person.currentProject}
            </p>
          )}
        </div>

        <div className="flex items-start gap-6 flex-shrink-0 flex-wrap">
          <Stat label="Employment" value={person.employmentType ?? "—"} />
          <Stat
            label="Joined"
            value={
              person.joinedAt
                ? (() => {
                    try {
                      return new Date(person.joinedAt).toLocaleDateString(
                        "en-US",
                        { month: "short", year: "numeric" },
                      );
                    } catch {
                      return person.joinedAt;
                    }
                  })()
                : "—"
            }
          />
          {person.managers && person.managers.length > 0 && (
            <Stat
              label="Manager"
              value={person.managers.map((m) => m.name).join(", ")}
            />
          )}
        </div>
      </div>
    </div>
  );
}

/* ── main PeopleList ── */
export default function PeopleList({
  search,
  team,
  project,
  status,
  activity,
  sort,
  people,
  onSelectPerson,
}: Props) {
  let filtered = [...people];

  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.globalJobTitle.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q) ||
        p.teams?.some((t) => teamName(t).toLowerCase().includes(q)) ||
        p.projects?.some((pr) => projName(pr).toLowerCase().includes(q)),
    );
  }

  if (team !== "All Teams")
    filtered = filtered.filter((p) =>
      p.teams?.some((t) => teamName(t) === team),
    );

  if (project !== "All Projects")
    filtered = filtered.filter((p) =>
      p.projects?.some((pr) => projName(pr) === project),
    );

  if (status !== "All Status")
    filtered = filtered.filter((p) => p.status === status);

  if (activity !== "All Activity")
    filtered = filtered.filter((p) => p.executionHealth === activity);

  if (sort === "Name (A-Z)")
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "Name (Z-A)")
    filtered.sort((a, b) => b.name.localeCompare(a.name));
  if (sort === "Highest Productivity")
    filtered.sort((a, b) => b.productivity - a.productivity);
  if (sort === "Highest Workload")
    filtered.sort((a, b) => b.workload - a.workload);

  if (filtered.length === 0) {
    return (
      <div className="mt-10 flex flex-col items-center justify-center py-16 rounded-[16px] border border-[#222020] bg-[#181816]">
        <p className="font-sans text-[13px] font-medium text-[#46433F]">
          No people match your filters
        </p>
        <p className="font-sans text-[11px] text-[#38352F] mt-1.5">
          Try adjusting your search or filter criteria
        </p>
      </div>
    );
  }

  return (
    <div className="mt-5 flex flex-col gap-3">
      {filtered.map((person) => (
        <PersonRow
          key={person.id}
          person={person}
          onClick={() => onSelectPerson?.(person)}
        />
      ))}
    </div>
  );
}
