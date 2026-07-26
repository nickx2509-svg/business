"use client";

import React, { useState } from "react";
import {
  Users,
  Users2,
  ListChecks,
  CheckCircle2,
  Hourglass,
  Ban,
  ClipboardCheck,
  FileSearch,
  Clock,
  Calendar,
  CalendarPlus,
  CalendarCheck2,
  Hash,
  Gauge,
  Eye,
  Pencil,
  Archive,
  MoreHorizontal,
  Building2,
  Code2,
  Palette,
  TrendingUp,
  HeartHandshake,
  BadgeDollarSign,
  ShieldCheck,
  Megaphone,
  Cog,
  Layers,
  Flag,
  GitBranch,
  HeartPulse,
  Trophy,
  Rocket,
  Zap,
  Activity,
  Wallet,
  Timer,
  ShieldAlert,
  UserCog,
  PlayCircle,
  MessageCircle,
  CheckCheck,
  Bug,
  FileCheck2,
  ArrowUpRight,
} from "lucide-react";

/* ─────────────────────────────────────────────────────────
   PALETTE — aligned with the manager surfaces so the app reads
   as one product. Flat, calm, muted. No shadows, no gradients.

   card bg          #1C1A19
   card bg hover    #201E1D
   panel bg         #201E1D
   border           #323230
   border hover     #3A3A39
   inner border     #2C2C2B
   text primary     #EDEBE6
   text secondary   #C2BDB6
   text muted       #8A8780
   text faint       #56534D
   accent blue      #9EC4F2  (Active / Completed / Engineering)
   accent violet    #B3A4DE  (Design / Product)
   accent clay      #CE7253  (High priority / Finance)
   accent teal      #7FBFAE  (Operations)
   accent tan       #B89B72  (Legal)
   status green     #6FA383  (Active / Healthy / Low risk)
   status amber     #D3A566  (On Hold / At Watch / Medium risk)
   status red       #C97B76  (At Risk / Critical / Blocked)
───────────────────────────────────────────────────────── */

interface Manager {
  name: string;
  role: string;
}

interface ProjectHealth {
  status: string;
  message: string;
}

interface Milestone {
  title: string;
  progress: number;
}

interface TopPerformer {
  name: string;
  role: string;
  completedTasks: number;
  completionRate: number;
}

interface MemberPreview {
  name: string;
  role: string;
  currentTask?: string;
}

interface ActivityItem {
  user: string;
  action: string;
  time: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: string;
  priority: string;
  progress: number;

  department: string;
  manager: Manager;
  connectedTeams: string[];
  members: number;

  totalTasks: number;
  completedTasks: number;
  activeTasks: number;
  blockedTasks: number;
  activeSprints: number;
  pendingApprovals: number;
  pendingReviews: number;
  completionRate: number;

  createdAt: string;
  lastUpdated: string;
  estimatedCompletion: string;
  currentSprint: string;

  budget: string;
  budgetUsed: string;

  risk: string;
  deploymentStatus: string;
  projectHealth: ProjectHealth;

  focusToday: string;
  weeklyVelocity: number;

  milestone: Milestone;
  topPerformer: TopPerformer;
  membersPreview: MemberPreview[];

  recentActivity?: ActivityItem[];
  totalActivityCount?: number;
}

interface Props {
  project: Project;
  onClick: () => void;
  onEdit: (project: Project, e: React.MouseEvent<HTMLButtonElement>) => void;
}

/* ── sample record — the exact shape supplied, for preview/testing ── */
export const sampleProjects: Project[] = [
  {
    id: "proj_001",
    name: "AI Workforce Assistant",
    description:
      "Building intelligent workforce automation for operational execution.",
    status: "ACTIVE",
    priority: "HIGH",
    progress: 62,

    department: "Engineering",
    manager: { name: "Sarah Johnson", role: "Engineering Manager" },
    connectedTeams: ["Frontend Team", "Backend Team", "AI Team", "QA Team"],
    members: 18,

    totalTasks: 84,
    completedTasks: 52,
    activeTasks: 26,
    blockedTasks: 6,
    activeSprints: 2,
    pendingApprovals: 5,
    pendingReviews: 11,
    completionRate: 92,

    createdAt: "12 Jan 2026",
    lastUpdated: "2 hours ago",
    estimatedCompletion: "24 Aug 2026",
    currentSprint: "Sprint 18",

    budget: "$148,000",
    budgetUsed: "$97,400",

    risk: "Low",
    deploymentStatus: "Testing",
    projectHealth: {
      status: "Healthy",
      message:
        "Project execution is progressing on schedule with no major blockers.",
    },

    focusToday: "61h",
    weeklyVelocity: 43,

    milestone: { title: "Authentication & Permissions", progress: 82 },

    topPerformer: {
      name: "Meet Jain",
      role: "Frontend Engineer",
      completedTasks: 26,
      completionRate: 97,
    },

    membersPreview: [
      {
        name: "Meet Jain",
        role: "Frontend Engineer",
        currentTask: "Dashboard Widgets",
      },
      {
        name: "Emily Brown",
        role: "UI Designer",
        currentTask: "Design Review",
      },
      {
        name: "Ryan Cooper",
        role: "Flutter Developer",
        currentTask: "Authentication Flow",
      },
      {
        name: "David Wilson",
        role: "QA Engineer",
        currentTask: "Regression Testing",
      },
      {
        name: "Sophia Lee",
        role: "UX Designer",
        currentTask: "Prototype Updates",
      },
    ],

    recentActivity: [
      {
        user: "Meet Jain",
        action: "completed Dashboard Widgets",
        time: "8 min ago",
      },
      {
        user: "Emily Brown",
        action: "submitted Design Review",
        time: "22 min ago",
      },
      {
        user: "Ryan Cooper",
        action: "resolved Authentication Flow issue",
        time: "1 hour ago",
      },
      {
        user: "David Wilson",
        action: "approved Regression Testing",
        time: "2 hours ago",
      },
      { user: "Sarah Johnson", action: "started Sprint 18", time: "Today" },
    ],
    totalActivityCount: 37,
  },
];

/* ── department → icon + accent color; kept distinct from the
   status/health/priority system since a company-wide admin view
   needs departments to read apart from each other at a glance ── */
const DEPT_CONFIG: Record<string, { icon: React.ReactNode; color: string }> = {
  Engineering: { icon: <Code2 size={17} />, color: "#9EC4F2" },
  Design: { icon: <Palette size={17} />, color: "#B3A4DE" },
  Marketing: { icon: <Megaphone size={17} />, color: "#D3A566" },
  Sales: { icon: <TrendingUp size={17} />, color: "#6FA383" },
  Finance: { icon: <BadgeDollarSign size={17} />, color: "#CE7253" },
  HR: { icon: <HeartHandshake size={17} />, color: "#C97B76" },
  Operations: { icon: <Cog size={17} />, color: "#7FBFAE" },
  Legal: { icon: <ShieldCheck size={17} />, color: "#B89B72" },
  Product: { icon: <Layers size={17} />, color: "#B3A4DE" },
};

function getDeptConfig(name: string) {
  for (const key of Object.keys(DEPT_CONFIG)) {
    if (name?.toLowerCase().includes(key.toLowerCase()))
      return DEPT_CONFIG[key];
  }
  return { icon: <Building2 size={17} />, color: "#8A8780" };
}

/* ── status → flat muted tone, same system as the manager page ── */
function getStatusStyle(status: string) {
  switch (status?.toUpperCase()) {
    case "ACTIVE":
      return {
        bg: "rgba(111,163,131,0.12)",
        text: "#6FA383",
        dot: "#6FA383",
        label: "Active",
      };
    case "ON_HOLD":
    case "PENDING":
      return {
        bg: "rgba(211,165,102,0.12)",
        text: "#D3A566",
        dot: "#D3A566",
        label: "On Hold",
      };
    case "AT_RISK":
      return {
        bg: "rgba(201,123,118,0.12)",
        text: "#C97B76",
        dot: "#C97B76",
        label: "At Risk",
      };
    case "CANCELLED":
      return {
        bg: "rgba(201,123,118,0.12)",
        text: "#C97B76",
        dot: "#C97B76",
        label: "Cancelled",
      };
    case "COMPLETED":
      return {
        bg: "rgba(158,196,242,0.12)",
        text: "#9EC4F2",
        dot: "#9EC4F2",
        label: "Completed",
      };
    case "DRAFT":
      return {
        bg: "rgba(138,135,128,0.12)",
        text: "#8A8780",
        dot: "#8A8780",
        label: "Draft",
      };
    default:
      return {
        bg: "rgba(138,135,128,0.12)",
        text: "#8A8780",
        dot: "#8A8780",
        label: status,
      };
  }
}

/* ── health → three tiers, drives both the badge and the top bar ── */
function getHealthStyle(status?: string) {
  const s = status?.toLowerCase().trim();
  if (!s)
    return {
      bg: "rgba(138,135,128,0.12)",
      text: "#8A8780",
      dot: "#8A8780",
      bar: "#56534D",
    };
  if (s === "healthy")
    return {
      bg: "rgba(111,163,131,0.12)",
      text: "#6FA383",
      dot: "#6FA383",
      bar: "#6FA383",
    };
  if (s === "at risk" || s === "at_risk")
    return {
      bg: "rgba(211,165,102,0.12)",
      text: "#D3A566",
      dot: "#D3A566",
      bar: "#D3A566",
    };
  if (s === "critical")
    return {
      bg: "rgba(201,123,118,0.12)",
      text: "#C97B76",
      dot: "#C97B76",
      bar: "#C97B76",
    };
  return {
    bg: "rgba(138,135,128,0.12)",
    text: "#8A8780",
    dot: "#8A8780",
    bar: "#56534D",
  };
}

/* ── priority → flat muted tone ── */
function getPriorityStyle(priority: string) {
  switch (priority?.toUpperCase()) {
    case "CRITICAL":
      return {
        bg: "rgba(201,123,118,0.14)",
        text: "#C97B76",
        label: "Critical",
      };
    case "HIGH":
      return { bg: "rgba(206,114,83,0.14)", text: "#CE7253", label: "High" };
    case "MEDIUM":
      return { bg: "rgba(211,165,102,0.14)", text: "#D3A566", label: "Medium" };
    case "LOW":
      return { bg: "rgba(111,163,131,0.14)", text: "#6FA383", label: "Low" };
    default:
      return { bg: "rgba(138,135,128,0.14)", text: "#8A8780", label: priority };
  }
}

function getRiskStyle(risk: string) {
  const r = risk?.toLowerCase();
  if (r === "high") return { text: "#C97B76", bg: "rgba(201,123,118,0.12)" };
  if (r === "medium") return { text: "#D3A566", bg: "rgba(211,165,102,0.12)" };
  return { text: "#6FA383", bg: "rgba(111,163,131,0.12)" };
}

function progressColor(v: number) {
  if (v >= 80) return "#6FA383";
  if (v >= 50) return "#9EC4F2";
  if (v >= 30) return "#D3A566";
  return "#C97B76";
}

const AVATAR_COLORS = [
  "#9EC4F2",
  "#CE7253",
  "#6FA383",
  "#8A8780",
  "#D3A566",
  "#B3A4DE",
];
function avatarColor(name: string) {
  let n = 0;
  for (let i = 0; i < name.length; i++) n += name.charCodeAt(i);
  return AVATAR_COLORS[n % AVATAR_COLORS.length];
}

function getInitials(name?: string | null) {
  if (!name) return "--";
  return name
    .trim()
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/* ── recent activity: no explicit type field this time, so a light
   keyword read on the action string picks a fitting icon — keeps
   the feed visually varied without asking the data for more than
   it gives ── */
function getActivityIcon(action: string) {
  const a = action?.toLowerCase() || "";
  if (a.includes("complet"))
    return { icon: <CheckCircle2 size={12} />, color: "#6FA383" };
  if (a.includes("approv"))
    return { icon: <CheckCheck size={12} />, color: "#D3A566" };
  if (a.includes("resolv") || a.includes("fix"))
    return { icon: <Bug size={12} />, color: "#CE7253" };
  if (a.includes("submit") || a.includes("review"))
    return { icon: <FileCheck2 size={12} />, color: "#9EC4F2" };
  if (a.includes("comment"))
    return { icon: <MessageCircle size={12} />, color: "#8A8780" };
  if (a.includes("start"))
    return { icon: <PlayCircle size={12} />, color: "#9EC4F2" };
  return { icon: <Activity size={12} />, color: "#8A8780" };
}

/* ── metric card — same shape used on the manager page: icon,
   big number, small uppercase label, flat boxed background ── */
function MetricChip({
  icon,
  value,
  label,
  color,
}: {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  color: string;
}) {
  return (
    <div
      className="flex-1 min-w-[80px] flex flex-col gap-1.5 px-3 py-2.5 rounded-[10px]"
      style={{ background: "#201E1D", border: "1px solid #2C2C2B" }}
    >
      <span style={{ color }}>{icon}</span>
      <div>
        <p className="text-[16px] font-bold leading-none text-[#EDEBE6] tracking-[-0.01em]">
          {value}
        </p>
        <p className="text-[9px] text-[#56534D] mt-1 uppercase tracking-[0.06em] font-semibold whitespace-nowrap">
          {label}
        </p>
      </div>
    </div>
  );
}

function InfoCell({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: { bg: string; border: string; text: string };
}) {
  return (
    <div className="min-w-0">
      <p className="text-[9px] uppercase tracking-[0.07em] text-[#56534D] font-semibold mb-1 flex items-center gap-1.5">
        {icon}
        {label}
      </p>
      <span
        className="inline-flex items-center px-2.5 h-[21px] rounded-[7px] text-[11px] font-medium max-w-full truncate"
        style={{
          background: tone.bg,
          border: `1px solid ${tone.border}`,
          color: tone.text,
        }}
      >
        {value}
      </span>
    </div>
  );
}

function ActionBtn({
  icon,
  label,
  visible,
  danger,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  visible: boolean;
  danger?: boolean;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const [hov, setHov] = useState(false);
  return (
    <button
      title={label}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(e);
      }}
      className="w-[28px] h-[28px] rounded-[8px] flex items-center justify-center transition-colors duration-150"
      style={{
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? "auto" : "none",
        background: hov
          ? danger
            ? "rgba(201,123,118,0.12)"
            : "rgba(158,196,242,0.10)"
          : "#201E1D",
        border: `1px solid ${hov ? (danger ? "rgba(201,123,118,0.30)" : "rgba(158,196,242,0.25)") : "#2C2C2B"}`,
        color: hov ? (danger ? "#C97B76" : "#9EC4F2") : "#56534D",
      }}
    >
      {icon}
    </button>
  );
}

function MetaChip({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-[#56534D]">{icon}</span>
      <span className="text-[10.5px] text-[#56534D]">{label}</span>
      <span className="text-[10.5px] text-[#8A8780] font-medium">{value}</span>
    </div>
  );
}

function MetaDot() {
  return (
    <span className="w-[3px] h-[3px] rounded-full bg-[#2C2C2B] flex-shrink-0" />
  );
}

function NeutralTag({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="inline-flex items-center gap-1 px-2.5 h-[21px] rounded-[6px] text-[11px] font-medium"
      style={{
        background: "rgba(138,135,128,0.10)",
        border: "1px solid rgba(138,135,128,0.22)",
        color: "#C2BDB6",
      }}
    >
      {children}
    </span>
  );
}

/* ── main component — a single project row/card for the admin's
   company-wide list ── */
function ProjectRow({ project, onClick, onEdit }: Props) {
  const [hovered, setHovered] = useState(false);

  const dc = getDeptConfig(project.department);
  const sc = getStatusStyle(project.status);
  const hc = getHealthStyle(project.projectHealth?.status);
  const pc = getPriorityStyle(project.priority);
  const rc = getRiskStyle(project.risk);
  const ac = avatarColor(project.manager?.name || "");
  const prgC = progressColor(project.progress);

  const visibleMembers = project.membersPreview.slice(0, 4);
  const extraMembers = project.membersPreview.length - visibleMembers.length;

  const activity = project.recentActivity ?? [];
  const totalActivity = project.totalActivityCount ?? activity.length;
  const moreActivity = Math.max(0, totalActivity - activity.length);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="rounded-[16px] cursor-pointer overflow-hidden transition-colors duration-150"
      style={{
        background: hovered ? "#201E1D" : "#1C1A19",
        border: `1px solid ${hovered ? "#3A3A39" : "#323230"}`,
      }}
    >
      {/* top accent — reads project health at a glance across the
         whole company list: green healthy, amber at risk, red
         critical, neutral gray when health hasn't been reported */}
      <div
        className="h-[3px] w-full"
        style={{ background: hc.bar, opacity: 0.8 }}
      />

      <div className="px-6 pt-4 pb-4">
        <div className="flex items-start gap-6 flex-wrap lg:flex-nowrap">
          {/* ══ LEFT — company-facing detail: identity, spend, delivery ══ */}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className="w-[38px] h-[38px] rounded-[10px] flex items-center justify-center flex-shrink-0"
                  style={{
                    background: `${dc.color}1A`,
                    border: `1px solid ${dc.color}40`,
                    color: dc.color,
                  }}
                >
                  {dc.icon}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h2 className="text-[16.5px] font-semibold text-[#EDEBE6] tracking-[-0.01em] truncate">
                      {project.name}
                    </h2>
                    <span
                      className="px-2.5 h-[20px] rounded-[6px] inline-flex items-center gap-1.5 text-[10px] font-medium shrink-0"
                      style={{ background: sc.bg, color: sc.text }}
                    >
                      <span
                        className="w-[5px] h-[5px] rounded-full"
                        style={{ background: sc.dot }}
                      />
                      {sc.label}
                    </span>
                    <span
                      className="px-2.5 h-[20px] rounded-[6px] inline-flex items-center gap-1.5 text-[10px] font-medium shrink-0"
                      style={{ background: hc.bg, color: hc.text }}
                    >
                      <span
                        className="w-[5px] h-[5px] rounded-full"
                        style={{ background: hc.dot }}
                      />
                      {project.projectHealth?.status || "Not reported"}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-[#6B6560] leading-relaxed max-w-[520px]">
                    {project.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span
                  className="px-2.5 h-[22px] rounded-full inline-flex items-center text-[10.5px] font-medium whitespace-nowrap"
                  style={{ background: pc.bg, color: pc.text }}
                >
                  {pc.label}
                </span>
                <span
                  className="px-2.5 h-[22px] rounded-full inline-flex items-center gap-1.5 text-[10.5px] font-medium whitespace-nowrap"
                  style={{ background: rc.bg, color: rc.text }}
                >
                  <ShieldAlert size={10} />
                  {project.risk} risk
                </span>
              </div>
            </div>

            {/* department / teams — the company-wide identifiers an
               admin scans first, before drilling into a single team */}
            <div className="flex flex-wrap items-center gap-1.5 mt-3">
              <NeutralTag>
                <Building2 size={10} />
                {project.department}
              </NeutralTag>
              {project.connectedTeams.slice(0, 3).map((t) => (
                <NeutralTag key={t}>
                  <GitBranch size={10} />
                  {t}
                </NeutralTag>
              ))}
              {project.connectedTeams.length > 3 && (
                <NeutralTag>
                  +{project.connectedTeams.length - 3} teams
                </NeutralTag>
              )}
            </div>

            {/* milestone — kept with its progress here, since an admin
               view is the one place that benefits from seeing exactly
               how far the current milestone has moved */}
            <div
              className="mt-3 rounded-[11px] px-4 py-2.5"
              style={{ background: "#201E1D", border: "1px solid #2C2C2B" }}
            >
              <div className="flex items-center justify-between gap-3 mb-1.5">
                <span className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#8A8780] uppercase tracking-[0.06em]">
                  <Flag size={11} style={{ color: "#CE7253" }} />
                  Milestone
                </span>
                <span className="text-[11.5px] font-medium text-[#EDEBE6] tabular-nums">
                  {project.milestone.progress}%
                </span>
              </div>
              <p className="text-[12.5px] text-[#C2BDB6] font-medium mb-1.5 truncate">
                {project.milestone.title}
              </p>
              <div className="h-[5px] rounded-full bg-[#161514] overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(100, Math.max(0, project.milestone.progress))}%`,
                    background: progressColor(project.milestone.progress),
                  }}
                />
              </div>
            </div>

            {/* metric cards — task + delivery load, the numbers an
               admin uses to judge whether a project needs attention */}
            <div className="flex items-stretch gap-2 mt-3.5 flex-wrap">
              <MetricChip
                icon={<ListChecks size={13} />}
                value={project.totalTasks}
                label="Total"
                color="#9EC4F2"
              />
              <MetricChip
                icon={<CheckCircle2 size={13} />}
                value={project.completedTasks}
                label="Completed"
                color="#6FA383"
              />
              <MetricChip
                icon={<Hourglass size={13} />}
                value={project.activeTasks}
                label="Active"
                color="#D3A566"
              />
              <MetricChip
                icon={<Ban size={13} />}
                value={project.blockedTasks}
                label="Blocked"
                color="#C97B76"
              />
              <MetricChip
                icon={<ClipboardCheck size={13} />}
                value={project.pendingApprovals}
                label="Approvals"
                color="#CE7253"
              />
              <MetricChip
                icon={<FileSearch size={13} />}
                value={project.pendingReviews}
                label="Reviews"
                color="#8A8780"
              />
              <MetricChip
                icon={<Layers size={13} />}
                value={project.activeSprints}
                label="Sprints"
                color="#B3A4DE"
              />
            </div>

            <div className="h-[1px] bg-[#2C2C2B] my-3.5" />

            {/* budget vs. spend + delivery status — the company-level
               context that separates an admin view from a team view */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-5 gap-y-3">
              <InfoCell
                icon={<Wallet size={11} />}
                label="Budget"
                value={project.budget}
                tone={{
                  bg: "rgba(206,114,83,0.10)",
                  border: "rgba(206,114,83,0.25)",
                  text: "#CE7253",
                }}
              />
              <InfoCell
                icon={<BadgeDollarSignIconFallback />}
                label="Budget Used"
                value={project.budgetUsed}
                tone={{
                  bg: "rgba(211,165,102,0.10)",
                  border: "rgba(211,165,102,0.25)",
                  text: "#D3A566",
                }}
              />
              <InfoCell
                icon={<Timer size={11} />}
                label="Current Sprint"
                value={project.currentSprint}
                tone={{
                  bg: "rgba(158,196,242,0.10)",
                  border: "rgba(158,196,242,0.25)",
                  text: "#9EC4F2",
                }}
              />
              <InfoCell
                icon={<Rocket size={11} />}
                label="Deployment"
                value={project.deploymentStatus}
                tone={{
                  bg: "rgba(111,163,131,0.10)",
                  border: "rgba(111,163,131,0.22)",
                  text: "#6FA383",
                }}
              />
              <InfoCell
                icon={<CalendarCheck2 size={11} />}
                label="Est. Completion"
                value={project.estimatedCompletion}
                tone={{
                  bg: "rgba(111,163,131,0.10)",
                  border: "rgba(111,163,131,0.22)",
                  text: "#6FA383",
                }}
              />
              <InfoCell
                icon={<CalendarPlus size={11} />}
                label="Created"
                value={project.createdAt}
                tone={{
                  bg: "rgba(138,135,128,0.10)",
                  border: "rgba(138,135,128,0.22)",
                  text: "#C2BDB6",
                }}
              />
            </div>

            {/* recent activity — bottom-left, gives the row a pulse so
               an admin can tell a project is actively moving without
               opening it */}
            {activity.length > 0 && (
              <>
                <div className="h-[1px] bg-[#2C2C2B] my-3.5" />
                <div>
                  <p className="text-[9px] uppercase tracking-[0.07em] text-[#56534D] font-semibold mb-2 flex items-center gap-1.5">
                    <Activity size={11} />
                    Recent Activity
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {activity.map((item, i) => {
                      const a = getActivityIcon(item.action);
                      return (
                        <div key={i} className="flex items-start gap-2">
                          <span
                            className="w-[20px] h-[20px] rounded-[6px] flex items-center justify-center shrink-0 mt-[1px]"
                            style={{
                              background: `${a.color}1A`,
                              color: a.color,
                            }}
                          >
                            {a.icon}
                          </span>
                          <p className="text-[12px] text-[#9C9689] leading-snug min-w-0">
                            <span className="text-[#C2BDB6] font-medium">
                              {item.user}
                            </span>{" "}
                            <span className="text-[#7A756E]">
                              {item.action}
                            </span>{" "}
                            <span className="text-[#56534D]">
                              · {item.time}
                            </span>
                          </p>
                        </div>
                      );
                    })}
                  </div>
                  {moreActivity > 0 && (
                    <div
                      className="mt-2 pt-2"
                      style={{ borderTop: "1px dashed #2C2C2B" }}
                    >
                      <p className="text-[11px] text-[#56534D] font-medium">
                        +{moreActivity} more update
                        {moreActivity === 1 ? "" : "s"}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-[10.5px] text-[#56534D] leading-relaxed">
                        <ArrowUpRight size={10} className="shrink-0" />
                        Open this project and visit the Activity tab to view the
                        complete activity history.
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* ══ RIGHT — control panel: health, team lead, top performer,
             member preview, momentum ══ */}
          <div
            className="w-full lg:w-[280px] shrink-0 rounded-[13px] px-4 py-3.5 flex flex-col gap-3"
            style={{ background: "#201E1D", border: "1px solid #2C2C2B" }}
          >
            {/* health leads the panel — the fastest signal an admin scans */}
            <div>
              <p className="text-[9px] uppercase tracking-[0.07em] text-[#56534D] font-semibold mb-1.5 flex items-center gap-1.5">
                <HeartPulse size={11} />
                Project Health
              </p>
              <span
                className="inline-flex items-center gap-1.5 px-2 h-[20px] rounded-[6px] text-[10.5px] font-medium mb-1.5"
                style={{ background: hc.bg, color: hc.text }}
              >
                <span
                  className="w-[5px] h-[5px] rounded-full"
                  style={{ background: hc.dot }}
                />
                {project.projectHealth?.status || "Not reported"}
              </span>
              <p className="text-[11.5px] text-[#8A8780] leading-relaxed">
                {project.projectHealth?.message ||
                  "No health update logged for this project yet."}
              </p>
            </div>

            <div className="h-[1px] bg-[#2C2C2B]" />

            {/* team lead */}
            <div>
              <p className="text-[9px] uppercase tracking-[0.07em] text-[#56534D] font-semibold mb-1.5 flex items-center gap-1.5">
                <UserCog size={11} />
                Team Lead
              </p>
              <div className="flex items-center gap-2.5">
                <div
                  className="w-[32px] h-[32px] rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                  style={{
                    background: `${ac}1F`,
                    border: `1px solid ${ac}45`,
                    color: ac,
                  }}
                >
                  {getInitials(project.manager?.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-medium text-[#EDEBE6] truncate">
                    {project.manager?.name}
                  </p>
                  <p className="text-[10.5px] text-[#56534D] truncate">
                    {project.manager?.role}
                  </p>
                </div>
              </div>
            </div>

            <div className="h-[1px] bg-[#2C2C2B]" />

            {/* top performer */}
            <div>
              <p className="text-[9px] uppercase tracking-[0.07em] text-[#56534D] font-semibold mb-1.5 flex items-center gap-1.5">
                <Trophy size={11} />
                Top Performer
              </p>
              <div className="flex items-center gap-2.5">
                <div
                  className="w-[32px] h-[32px] rounded-full border flex items-center justify-center shrink-0"
                  style={{
                    background: "rgba(206,114,83,0.12)",
                    borderColor: "rgba(206,114,83,0.30)",
                  }}
                >
                  <span
                    className="text-[10px] font-bold"
                    style={{ color: "#CE7253" }}
                  >
                    {getInitials(project.topPerformer.name)}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-medium text-[#EDEBE6] truncate">
                    {project.topPerformer.name}
                  </p>
                  <p className="text-[10.5px] text-[#56534D] truncate">
                    {project.topPerformer.role}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                <span
                  className="px-2 h-[20px] rounded-[6px] flex items-center text-[10px] font-medium"
                  style={{
                    background: "rgba(111,163,131,0.12)",
                    color: "#6FA383",
                  }}
                >
                  {project.topPerformer.completedTasks} tasks
                </span>
                <span
                  className="px-2 h-[20px] rounded-[6px] flex items-center text-[10px] font-medium"
                  style={{
                    background: "rgba(158,196,242,0.12)",
                    color: "#9EC4F2",
                  }}
                >
                  {project.topPerformer.completionRate}%
                </span>
              </div>
            </div>

            <div className="h-[1px] bg-[#2C2C2B]" />

            {/* member preview — first 4, then a +N badge */}
            <div>
              <p className="text-[9px] uppercase tracking-[0.07em] text-[#56534D] font-semibold mb-1.5 flex items-center gap-1.5">
                <Users2 size={11} />
                Member Preview
              </p>
              <div className="flex flex-col gap-2">
                {visibleMembers.map((mate, i) => {
                  const tone = AVATAR_COLORS[i % AVATAR_COLORS.length];
                  return (
                    <div key={i} className="flex items-center gap-2">
                      <div
                        className="w-[24px] h-[24px] rounded-full border flex items-center justify-center shrink-0"
                        style={{
                          background: `${tone}1F`,
                          borderColor: `${tone}45`,
                        }}
                      >
                        <span
                          className="text-[8.5px] font-bold"
                          style={{ color: tone }}
                        >
                          {getInitials(mate.name)}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11.5px] font-medium text-[#EDEBE6] truncate">
                          {mate.name}
                        </p>
                        <p className="text-[10px] text-[#56534D] truncate">
                          {mate.currentTask || mate.role}
                        </p>
                      </div>
                    </div>
                  );
                })}
                {extraMembers > 0 && (
                  <div className="flex items-center gap-2">
                    <div className="w-[24px] h-[24px] rounded-full border border-[#2C2C2B] bg-[#242220] flex items-center justify-center shrink-0">
                      <span className="text-[8.5px] font-semibold text-[#8A8780]">
                        +{extraMembers}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#56534D]">
                      {extraMembers} more{" "}
                      {extraMembers === 1 ? "member" : "members"}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="h-[1px] bg-[#2C2C2B]" />

            {/* momentum */}
            <div>
              <p className="text-[9px] uppercase tracking-[0.07em] text-[#56534D] font-semibold mb-1.5 flex items-center gap-1.5">
                <Activity size={11} />
                Momentum
              </p>
              <div className="grid grid-cols-2 gap-2">
                <div
                  className="rounded-[8px] px-2.5 py-2"
                  style={{ background: "#1C1A19", border: "1px solid #2C2C2B" }}
                >
                  <span className="flex items-center gap-1.5 text-[#D3A566]">
                    <Zap size={11} />
                    <span className="text-[13px] font-bold text-[#EDEBE6] tabular-nums">
                      {project.weeklyVelocity}
                    </span>
                  </span>
                  <p className="text-[9px] text-[#56534D] uppercase tracking-[0.05em] font-semibold mt-1">
                    Tasks / week
                  </p>
                </div>
                <div
                  className="rounded-[8px] px-2.5 py-2"
                  style={{ background: "#1C1A19", border: "1px solid #2C2C2B" }}
                >
                  <span className="flex items-center gap-1.5 text-[#9EC4F2]">
                    <Clock size={11} />
                    <span className="text-[13px] font-bold text-[#EDEBE6] tabular-nums">
                      {project.focusToday}
                    </span>
                  </span>
                  <p className="text-[9px] text-[#56534D] uppercase tracking-[0.05em] font-semibold mt-1">
                    Focus today
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ══ FOOTER: meta + action buttons ══ */}
        <div className="h-[1px] bg-[#2C2C2B] my-3.5" />
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <MetaChip
              icon={<Clock size={9} />}
              label="Updated"
              value={project.lastUpdated}
            />
            <MetaDot />
            <MetaChip
              icon={<Hash size={9} />}
              label="ID"
              value={project.id.split("_").pop()?.toUpperCase() ?? project.id}
            />
            <MetaDot />
            <MetaChip
              icon={<Users size={9} />}
              label="Members"
              value={`${project.members} people`}
            />
            <MetaDot />
            <div className="flex items-center gap-1.5">
              <Gauge size={9} className="text-[#56534D]" />
              <span className="text-[10.5px] text-[#56534D]">Progress</span>
              <span
                className="text-[10.5px] font-semibold"
                style={{ color: prgC }}
              >
                {project.progress}%
              </span>
            </div>
            <MetaDot />
            <MetaChip
              icon={<Calendar size={9} />}
              label="Due"
              value={project.estimatedCompletion}
            />
          </div>

          <div className="flex items-center gap-1 flex-shrink-0">
            <ActionBtn
              icon={<Eye size={12} />}
              label="View"
              visible={hovered}
              onClick={() => onClick()}
            />
            <ActionBtn
              icon={<Pencil size={12} />}
              label="Edit"
              visible={hovered}
              onClick={(e) => onEdit(project, e)}
            />
            <ActionBtn
              icon={<Archive size={12} />}
              label="Archive"
              visible={hovered}
              danger
            />
            <ActionBtn
              icon={<MoreHorizontal size={12} />}
              label="More"
              visible={hovered}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* small local fallback so the "Budget Used" info cell has its own
   icon distinct from "Budget" without importing a second dollar icon */
function BadgeDollarSignIconFallback() {
  return <BadgeDollarSign size={11} />;
}

export default ProjectRow;
