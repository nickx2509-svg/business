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
} from "lucide-react";

import { WorkforcePerson } from "../../../hook/useWorkforce";

interface Props {
  person: WorkforcePerson;
  onClick?: () => void;
}
/* ── colour helpers ── */
function pctColor(v: number) {
  if (v >= 75)
    return {
      color: "#A7D8BC",
      bg: "rgba(115,210,159,0.035)",
      border: "rgba(115,210,159,0.08)",
    };
  if (v >= 50)
    return {
      color: "rgba(240,184,90,0.65)",
      bg: "rgba(240,184,90,0.06)",
      border: "rgba(240,184,90,0.13)",
    };
  return {
    color: "rgba(224,120,120,0.60)",
    bg: "rgba(224,120,120,0.05)",
    border: "rgba(224,120,120,0.12)",
  };
}

function pendingColor(v: number) {
  if (v === 0)
    return {
      color: "#A7D8BC",
      bg: "rgba(115,210,159,0.035)",
      border: "rgba(115,210,159,0.08)",
    };
  if (v <= 3)
    return {
      color: "rgba(240,184,90,0.60)",
      bg: "rgba(240,184,90,0.05)",
      border: "rgba(240,184,90,0.12)",
    };
  return {
    color: "rgba(224,120,120,0.58)",
    bg: "rgba(224,120,120,0.05)",
    border: "rgba(224,120,120,0.12)",
  };
}

function neutralPill() {
  return {
    color: "#56524C",
    bg: "rgba(255,255,255,0.025)",
    border: "rgba(255,255,255,0.06)",
  };
}

function focusPill() {
  return {
    color: "rgba(109,210,210,0.58)",
    bg: "rgba(109,210,210,0.05)",
    border: "rgba(109,210,210,0.12)",
  };
}

function workloadBarColor(v: number) {
  if (v >= 85) return "rgba(224,120,120,0.65)";
  if (v >= 65) return "rgba(240,184,90,0.55)";
  return "rgba(115,210,159,0.55)";
}

function healthConfig(h: string) {
  switch (h) {
    case "Healthy":
      return {
        color: "rgba(115,210,159,0.60)",
        bg: "rgba(115,210,159,0.06)",
        border: "rgba(115,210,159,0.13)",
        dot: "#73D29F",
      };
    case "Watch":
      return {
        color: "rgba(240,184,90,0.60)",
        bg: "rgba(240,184,90,0.06)",
        border: "rgba(240,184,90,0.13)",
        dot: "#F0B85A",
      };
    default:
      return {
        color: "rgba(224,120,120,0.58)",
        bg: "rgba(224,120,120,0.05)",
        border: "rgba(224,120,120,0.12)",
        dot: "#E07878",
      };
  }
}

function statusConfig(s: string) {
  switch (s) {
    case "ACTIVE":
      return { dot: "rgba(115,210,159,0.70)", color: "rgba(115,210,159,0.55)" };
    case "BUSY":
      return { dot: "rgba(240,184,90,0.70)", color: "rgba(240,184,90,0.55)" };
    case "AWAY":
      return { dot: "rgba(232,180,120,0.65)", color: "rgba(232,180,120,0.50)" };
    default:
      return { dot: "#3A3835", color: "#3A3835" };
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

const AVATAR_PALETTE = [
  {
    bg: "rgba(109,178,248,0.10)",
    border: "rgba(109,178,248,0.22)",
    text: "rgba(109,178,248,0.75)",
  },
  {
    bg: "rgba(185,150,255,0.10)",
    border: "rgba(185,150,255,0.22)",
    text: "rgba(185,150,255,0.75)",
  },
  {
    bg: "rgba(115,210,159,0.10)",
    border: "rgba(115,210,159,0.22)",
    text: "rgba(115,210,159,0.75)",
  },
  {
    bg: "rgba(240,184,90,0.10)",
    border: "rgba(240,184,90,0.22)",
    text: "rgba(240,184,90,0.75)",
  },
  {
    bg: "rgba(232,120,120,0.10)",
    border: "rgba(232,120,120,0.22)",
    text: "rgba(232,120,120,0.72)",
  },
  {
    bg: "rgba(109,210,210,0.10)",
    border: "rgba(109,210,210,0.22)",
    text: "rgba(109,210,210,0.75)",
  },
  {
    bg: "rgba(184,155,114,0.10)",
    border: "rgba(184,155,114,0.22)",
    text: "rgba(184,155,114,0.75)",
  },
  {
    bg: "rgba(154,150,176,0.10)",
    border: "rgba(154,150,176,0.22)",
    text: "rgba(154,150,176,0.72)",
  },
];
function avatarPalette(name: string) {
  let n = 0;
  for (let i = 0; i < name.length; i++) n += name.charCodeAt(i);
  return AVATAR_PALETTE[n % AVATAR_PALETTE.length];
}

export const DEPT_COLORS: Record<
  string,
  { bg: string; border: string; text: string }
> = {
  Engineering: {
    bg: "rgba(109,178,248,0.06)",
    border: "rgba(109,178,248,0.14)",
    text: "rgba(109,178,248,0.60)",
  },
  Design: {
    bg: "rgba(185,150,255,0.06)",
    border: "rgba(185,150,255,0.14)",
    text: "rgba(185,150,255,0.60)",
  },
  "Quality Assurance": {
    bg: "rgba(109,210,210,0.06)",
    border: "rgba(109,210,210,0.14)",
    text: "rgba(109,210,210,0.60)",
  },
  Operations: {
    bg: "rgba(240,184,90,0.06)",
    border: "rgba(240,184,90,0.14)",
    text: "rgba(240,184,90,0.60)",
  },
  Marketing: {
    bg: "rgba(232,180,120,0.06)",
    border: "rgba(232,180,120,0.14)",
    text: "rgba(232,180,120,0.60)",
  },
  Finance: {
    bg: "rgba(115,210,159,0.06)",
    border: "rgba(115,210,159,0.14)",
    text: "rgba(115,210,159,0.60)",
  },
  HR: {
    bg: "rgba(184,155,114,0.06)",
    border: "rgba(184,155,114,0.14)",
    text: "rgba(184,155,114,0.60)",
  },
};
function deptStyle(dept: string) {
  return (
    DEPT_COLORS[dept] ?? {
      bg: "rgba(154,150,176,0.06)",
      border: "rgba(154,150,176,0.14)",
      text: "rgba(154,150,176,0.60)",
    }
  );
}

/* ── metric pill ── */
function MetricPill({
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
      className="flex flex-col gap-2 px-3 py-2.5 rounded-[10px]"
      style={{ background: col.bg, border: `1px solid ${col.border}` }}
    >
      <div className="flex items-center gap-1.5">
        <span style={{ color: col.color }}>{icon}</span>
        <p className="font-sans text-[9px] font-semibold uppercase tracking-[0.08em] text-[#3E3B38] whitespace-nowrap leading-none">
          {label}
        </p>
      </div>
      <p
        className="font-heading text-[16px] font-semibold leading-none"
        style={{ color: col.color }}
      >
        {value}
      </p>
    </div>
  );
}

/* ── stat item ── */
function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="font-sans text-[9px] font-semibold uppercase tracking-[0.08em] text-[#38352F]">
        {label}
      </p>
      <p className="font-sans text-[12px] font-medium text-[#8A847D]">
        {value}
      </p>
    </div>
  );
}

/* ── main ── */
export default function PeopleRow({ person, onClick }: Props) {
  const [hovered, setHovered] = useState(false);

  const hc = healthConfig(person.executionHealth);
  const sc = statusConfig(person.status);
  const av = avatarPalette(person.name);
  const ds = deptStyle(person.department);
  const wlC = workloadBarColor(person.workload);

  const completionRate =
    person.totalTasks > 0
      ? Math.round((person.completedTasks / person.totalTasks) * 100)
      : 0;

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="cursor-pointer rounded-[18px] transition-all duration-[200ms] ease-out"
      style={{
        background: `${hovered ? "#20201D" : "#1B1B18"}`,
        border: `1px solid ${hovered ? "#363632" : "#363632"}`,
        padding: "22px 24px",
      }}
    >
      {/* ── ROW 1: identity ── */}
      <div className="flex items-start justify-between gap-4 mb-5">
        <div className="flex items-start gap-4 min-w-0">
          {/* avatar */}
          <div
            className="w-[44px] h-[44px] rounded-full flex items-center justify-center font-heading text-[14px] font-semibold flex-shrink-0"
            style={{
              background: av.bg,
              border: `1.5px solid ${av.border}`,
              color: av.text,
            }}
          >
            {getInitials(person.name)}
          </div>

          {/* name block */}
          <div className="min-w-0">
            {/* name + live dot */}
            <div className="flex items-center gap-2.5 mb-1 flex-wrap">
              <h3 className="font-heading text-[14.5px] font-semibold text-[#E0DCD7] leading-tight">
                {person.name}
              </h3>
              <div className="flex items-center gap-1">
                <span
                  className="w-[5px] h-[5px] rounded-full"
                  style={{ background: sc.dot }}
                />
                <span
                  className="font-sans text-[10px] font-medium"
                  style={{ color: sc.color }}
                >
                  {person.status}
                </span>
              </div>
            </div>

            {/* job title */}
            <p className="font-sans text-[12px] text-[#4E4A46] mb-3">
              {person.globalJobTitle}
            </p>

            {/* dept + teams */}
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="text-[#363632] text-[14px] font-mono">
                Department,
              </p>
              {person.department && (
                <span
                  className="flex items-center gap-1 px-2 py-0.5 rounded-[5px] font-sans text-[9.5px] font-semibold"
                  style={{
                    background: ds.bg,
                    border: `1px solid ${ds.border}`,
                    color: ds.text,
                  }}
                >
                  <Building2 size={8} />
                  {person.department}
                </span>
              )}
              <p className="text-[#363632] text-[14px] font-mono">Teams,</p>
              {person.teams?.slice(0, 2).map((team) => (
                <span
                  key={team.id}
                  className="flex items-center gap-1 px-2 py-0.5 rounded-[5px] font-sans text-[9.5px] font-medium"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.07)",
                    color: "#52504C",
                  }}
                >
                  <Users size={7} />
                  {team.name}
                </span>
              ))}

              {person.teams?.length > 2 && (
                <span
                  className="px-1.5 py-0.5 rounded-[5px] font-sans text-[9.5px] font-medium"
                  style={{
                    background: "rgba(255,255,255,0.025)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    color: "#46433F",
                  }}
                >
                  +{person.teams.length - 2}
                </span>
              )}

              <p className="text-[#363632] text-[14px] font-mono">Projects,</p>

              {person.projects.slice(0, 2).map((project) => (
                <span
                  key={project.id}
                  className="flex items-center gap-1 px-2 py-0.5 rounded-[5px]"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.07)",
                    color: "#52504C",
                  }}
                >
                  <Briefcase size={7} />
                  {project.title}
                </span>
              ))}

              {person.projects.length > 2 && (
                <span
                  className="px-1.5 py-0.5 rounded-[5px]"
                  style={{
                    background: "rgba(255,255,255,0.025)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    color: "#46433F",
                  }}
                >
                  +{person.projects.length - 2}
                </span>
              )}
            </div>

            {/* email + id */}
            <div className="flex items-center gap-3 mt-2.5 flex-wrap">
              <div className="flex items-center gap-1">
                <Mail size={9} className="text-[#36332F]" />
                <span className="font-mono text-[10px] text-[#46433F]">
                  {person.email}
                </span>
              </div>
              <span className="w-[2px] h-[2px] rounded-full bg-[#36332F]" />
              <div className="flex items-center gap-1">
                <Hash size={9} className="text-[#36332F]" />
                <span className="font-mono text-[10px] text-[#46433F]">
                  {person.employeeId}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* health + activity */}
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
              className="font-sans text-[9.5px] font-semibold"
              style={{ color: hc.color }}
            >
              {person.executionHealth}
            </span>
          </div>
        </div>
      </div>

      {/* ── WORKLOAD BAR ── */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-1.5">
          <p className="font-sans text-[9px] font-semibold uppercase tracking-[0.07em] text-[#36332F]">
            Workload
          </p>
          <p
            className="font-mono text-[10px] font-semibold"
            style={{ color: wlC }}
          >
            {person.workload}%
          </p>
        </div>
        {/* thin track */}
        <div
          className="h-[3px] rounded-full"
          style={{ background: "rgba(255,255,255,0.04)" }}
        >
          <div
            className="h-full rounded-full transition-all duration-[300ms]"
            style={{ width: `${person.workload}%`, background: wlC }}
          />
        </div>
      </div>

      {/* ── METRIC PILLS ── */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-5">
        <MetricPill
          icon={<Briefcase size={10} />}
          label="Tasks"
          value={person.totalTasks}
          col={neutralPill()}
        />
        <MetricPill
          icon={<CheckCircle2 size={10} />}
          label="Done"
          value={`${completionRate}%`}
          col={pctColor(completionRate)}
        />
        <MetricPill
          icon={<TrendingUp size={10} />}
          label="Proactivity"
          value={`${person.productivity}%`}
          col={pctColor(person.productivity)}
        />
        <MetricPill
          icon={<ShieldCheck size={10} />}
          label="Quality"
          value={`${person.quality}%`}
          col={pctColor(person.quality)}
        />
        <MetricPill
          icon={<AlertTriangle size={10} />}
          label="Pending"
          value={person.pendingReview}
          col={pendingColor(person.pendingReview)}
        />
        <MetricPill
          icon={<Clock3 size={10} />}
          label="Focus"
          value={person.focusToday}
          col={focusPill()}
        />
      </div>

      {/* ── DIVIDER ── */}
      <div className="h-[1px] mb-4" style={{ background: "#1E1E1C" }} />

      {/* ── BOTTOM: current task + meta ── */}
      <div className="flex items-start justify-between gap-6 flex-wrap">
        <div className="min-w-0 flex-1">
          <p className="font-sans text-[9px] font-semibold uppercase tracking-[0.07em] text-[#36332F] mb-1.5">
            Current Task
          </p>
          <p className="font-sans text-[10px] text-[#59544E] mt-1">
            {person.currentTask || "—"}
          </p>
          <p className="font-sans text-[10px] text-[#59544E] mt-1">
            {person.currentProject}
          </p>
        </div>

        <div className="flex items-start gap-7 flex-shrink-0">
          <StatItem
            label="Manager"
            value={
              person.managers.length
                ? person.managers.map((m) => m.name).join(", ")
                : "-"
            }
          />{" "}
          <StatItem
            label="Last Active"
            value={
              person.lastActive
                ? new Date(person.lastActive).toLocaleString()
                : "-"
            }
          />
          <StatItem
            label="Joined"
            value={new Date(person.joinedAt).toLocaleDateString()}
          />
        </div>
      </div>
    </div>
  );
}
