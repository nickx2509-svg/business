"use client";

import React, { useMemo, useState } from "react";
import {
  FolderKanban,
  Users2,
  ListChecks,
  CheckCircle2,
  Hourglass,
  Ban,
  ClipboardCheck,
  FileSearch,
  Building2,
  Wallet,
  Timer,
  CalendarCheck2,
  CalendarPlus,
  Rocket,
  Flag,
  Trophy,
  HeartPulse,
  Zap,
  Activity,
  Eye,
  Pencil,
  PauseCircle,
  MoreHorizontal,
  Clock,
  Hash,
  Users,
  ShieldAlert,
  Pin,
  MessageCircle,
  CheckCheck,
  Bug,
  ArrowUpRight,
} from "lucide-react";

/* ─────────────────────────────────────────────────────────
   PALETTE — same family used across the manager surfaces.
   Flat, calm, muted. No shadows, no gradients, no 3D.

   card bg          #1C1A19
   card bg hover    #201E1D
   panel bg         #201E1D
   border           #323230
   border hover     #3A3A39
   inner border     #2C2C2B
   text primary     #EDEBE6
   text muted       #8A8780
   text faint       #56534D
   accent blue      #9EC4F2
   accent clay      #CE7253
   status green     #6FA383  (Active / Healthy / Low risk / Completed)
   status amber     #D3A566  (On Hold / At Watch / Medium risk)
   status red       #C97B76  (At Risk / Blocked / Critical / High risk)
───────────────────────────────────────────────────────── */

interface TopPerformer {
  name: string;
  role: string;
  completedTasks: number;
  completionRate: number;
}

interface ProjectHealth {
  status: string;
  message: string;
}

interface Milestone {
  title: string;
  progress?: number;
}

interface MemberPreview {
  name: string;
  role: string;
  currentTask?: string;
  progress?: number;
}

interface ActivityItem {
  type: string;
  user: string;
  action: string;
  target: string;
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
  myRole: string;
  connectedTeams: string[];
  members: number;

  totalTasks: number;
  completedTasks: number;
  activeTasks: number;
  blockedTasks: number;
  pendingApprovals: number;
  pendingReviews: number;
  completionRate: number;
  weeklyVelocity: number;
  focusToday: string;

  currentSprint: string;
  estimatedCompletion: string;
  createdAt: string;
  lastUpdate: string;

  budget: string;
  risk: string;
  deploymentStatus: string;
  projectHealth: ProjectHealth;
  milestone: Milestone;
  topPerformer: TopPerformer;
  recentActivity?: ActivityItem[];
  activityCount?: number;
  membersPreview: MemberPreview[];
}

interface Props {
  projects?: Project[];
  search?: string;
  statusFilter?: string;
  priorityFilter?: string;
  departmentFilter?: string;
  sortFilter?: string;
  onSelectProject?: (project: Project) => void;
  onEditProject?: (project: Project) => void;
}

/* ── dummy data — the record supplied, plus two siblings so the
   list demonstrates its filter/sort/health/activity states out
   of the box ── */
export const projects: Project[] = [
  {
    id: "proj_001",
    name: "Workforce Mobile App",
    description:
      "Employee mobile application for task execution and proof submission.",
    status: "ACTIVE",
    priority: "CRITICAL",
    progress: 74,

    department: "Engineering",
    myRole: "Engineering Manager",
    connectedTeams: ["Frontend Team", "Backend Team", "QA Team"],
    members: 12,

    totalTasks: 148,
    completedTasks: 109,
    activeTasks: 31,
    blockedTasks: 8,
    pendingApprovals: 6,
    pendingReviews: 9,
    completionRate: 92,
    weeklyVelocity: 38,
    focusToday: "38h",

    currentSprint: "Sprint 18",
    estimatedCompletion: "18 Aug 2026",
    createdAt: "12 Jan 2026",
    lastUpdate: "2 hours ago",

    budget: "$48,000",
    risk: "Low",
    deploymentStatus: "Testing",

    projectHealth: {
      status: "Healthy",
      message:
        "Development is progressing on schedule with no critical blockers.",
    },

    milestone: {
      title: "Authentication Module",
    },

    topPerformer: {
      name: "Meet Jain",
      role: "Frontend Engineer",
      completedTasks: 26,
      completionRate: 97,
    },

    recentActivity: [
      {
        type: "TASK_COMPLETED",
        user: "Meet Jain",
        action: "completed",
        target: "Dashboard Widgets",
        time: "8 min ago",
      },
      {
        type: "TASK_ASSIGNED",
        user: "Sarah Johnson",
        action: "assigned",
        target: "Authentication Flow",
        time: "21 min ago",
      },
      {
        type: "COMMENT",
        user: "Emily Brown",
        action: "commented on",
        target: "Design Review",
        time: "47 min ago",
      },
      {
        type: "APPROVAL",
        user: "David Wilson",
        action: "approved",
        target: "Regression Testing",
        time: "1 hour ago",
      },
      {
        type: "BUG_FIXED",
        user: "Ryan Cooper",
        action: "resolved",
        target: "Login API Issue",
        time: "2 hours ago",
      },
    ],
    activityCount: 18,

    membersPreview: [
      {
        name: "Meet Jain",
        role: "Frontend Engineer",
        currentTask: "Building Dashboard Widgets",
        progress: 82,
      },
      {
        name: "Emily Brown",
        role: "UI Designer",
        currentTask: "Design Review",
        progress: 74,
      },
      {
        name: "Ryan Cooper",
        role: "Flutter Developer",
        currentTask: "Authentication Flow",
        progress: 65,
      },
      {
        name: "David Wilson",
        role: "QA Engineer",
        currentTask: "Regression Testing",
        progress: 88,
      },
      {
        name: "Sophia Lee",
        role: "UX Designer",
        currentTask: "Prototype Updates",
        progress: 71,
      },
    ],
  },
  {
    id: "proj_002",
    name: "Business Intelligence Dashboard",
    description:
      "Unified reporting layer for finance and operations across all regions.",
    status: "ON_HOLD",
    priority: "HIGH",
    progress: 41,

    department: "Data & Analytics",
    myRole: "Program Manager",
    connectedTeams: ["Data Platform", "Design Systems"],
    members: 7,

    totalTasks: 86,
    completedTasks: 35,
    activeTasks: 19,
    blockedTasks: 12,
    pendingApprovals: 3,
    pendingReviews: 4,
    completionRate: 68,
    weeklyVelocity: 14,
    focusToday: "11h",

    currentSprint: "Sprint 7",
    estimatedCompletion: "30 Sep 2026",
    createdAt: "04 Mar 2026",
    lastUpdate: "1 day ago",

    budget: "$29,500",
    risk: "Medium",
    deploymentStatus: "Staging",

    projectHealth: {
      status: "At Watch",
      message: "Blocked pending sign-off on the regional data schema.",
    },

    milestone: {
      title: "Regional Rollout Spec",
    },

    topPerformer: {
      name: "Aria Kapoor",
      role: "Data Analyst",
      completedTasks: 15,
      completionRate: 89,
    },

    recentActivity: [
      {
        type: "COMMENT",
        user: "Henry Adams",
        action: "commented on",
        target: "Pipeline Refactor",
        time: "34 min ago",
      },
      {
        type: "TASK_ASSIGNED",
        user: "Aria Kapoor",
        action: "assigned",
        target: "Schema Validation",
        time: "2 hours ago",
      },
      {
        type: "BUG_FIXED",
        user: "Grace Hall",
        action: "resolved",
        target: "Report Template Overflow",
        time: "5 hours ago",
      },
    ],
    activityCount: 9,

    membersPreview: [
      {
        name: "Aria Kapoor",
        role: "Data Analyst",
        currentTask: "Schema Validation",
        progress: 58,
      },
      {
        name: "Henry Adams",
        role: "BI Engineer",
        currentTask: "Pipeline Refactor",
        progress: 40,
      },
      {
        name: "Grace Hall",
        role: "Product Designer",
        currentTask: "Report Templates",
        progress: 52,
      },
    ],
  },
  {
    id: "proj_003",
    name: "Customer Portal Revamp",
    description:
      "Self-service billing, support and account management for enterprise clients.",
    status: "AT_RISK",
    priority: "HIGH",
    progress: 29,

    department: "Engineering",
    myRole: "Delivery Lead",
    connectedTeams: ["Backend Team", "Support Tools"],
    members: 9,

    totalTasks: 112,
    completedTasks: 33,
    activeTasks: 26,
    blockedTasks: 21,
    pendingApprovals: 8,
    pendingReviews: 5,
    completionRate: 47,
    weeklyVelocity: 9,
    focusToday: "16h",

    currentSprint: "Sprint 4",
    estimatedCompletion: "12 Nov 2026",
    createdAt: "22 Apr 2026",
    lastUpdate: "5 hours ago",

    budget: "$61,200",
    risk: "High",
    deploymentStatus: "Development",

    projectHealth: {
      status: "At Risk",
      message: "Third-party billing API delays are pushing the critical path.",
    },

    milestone: {
      title: "Billing API Integration",
    },

    topPerformer: {
      name: "Daniel Kim",
      role: "Backend Engineer",
      completedTasks: 12,
      completionRate: 84,
    },

    recentActivity: [
      {
        type: "TASK_ASSIGNED",
        user: "Daniel Kim",
        action: "assigned",
        target: "Billing API Contracts",
        time: "1 hour ago",
      },
      {
        type: "COMMENT",
        user: "Olivia Smith",
        action: "commented on",
        target: "Edge Case Testing",
        time: "3 hours ago",
      },
      {
        type: "BUG_FIXED",
        user: "James Walker",
        action: "resolved",
        target: "Webhook Retry Loop",
        time: "6 hours ago",
      },
    ],
    activityCount: 14,

    membersPreview: [
      {
        name: "Daniel Kim",
        role: "Backend Engineer",
        currentTask: "Billing API Contracts",
        progress: 44,
      },
      {
        name: "Olivia Smith",
        role: "QA Engineer",
        currentTask: "Edge Case Testing",
        progress: 37,
      },
      {
        name: "James Walker",
        role: "Backend Engineer",
        currentTask: "Webhook Retry Logic",
        progress: 29,
      },
      {
        name: "Noah Bennett",
        role: "Support Engineer",
        currentTask: "Legacy Migration",
        progress: 20,
      },
      {
        name: "Priya Nair",
        role: "Backend Engineer",
        currentTask: "Rate Limit Handling",
        progress: 51,
      },
    ],
  },
];

/* ── status → flat muted tone ── */
function getStatusStyle(status: string) {
  switch (status?.toUpperCase()) {
    case "ACTIVE":
      return { bg: "rgba(111,163,131,0.12)", text: "#6FA383", dot: "#6FA383", label: "Active" };
    case "ON_HOLD":
      return { bg: "rgba(211,165,102,0.12)", text: "#D3A566", dot: "#D3A566", label: "On Hold" };
    case "AT_RISK":
      return { bg: "rgba(201,123,118,0.12)", text: "#C97B76", dot: "#C97B76", label: "At Risk" };
    case "COMPLETED":
      return { bg: "rgba(158,196,242,0.12)", text: "#9EC4F2", dot: "#9EC4F2", label: "Completed" };
    case "ARCHIVED":
      return { bg: "rgba(138,135,128,0.12)", text: "#8A8780", dot: "#8A8780", label: "Archived" };
    default:
      return { bg: "rgba(138,135,128,0.12)", text: "#8A8780", dot: "#8A8780", label: status };
  }
}

/* priority → flat muted tone */
function getPriorityStyle(priority: string) {
  switch (priority?.toUpperCase()) {
    case "CRITICAL":
      return { bg: "rgba(201,123,118,0.14)", text: "#C97B76", label: "Critical" };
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

/* health status → same flat tone system */
function getHealthStyle(status: string) {
  const s = status?.toLowerCase();
  if (s === "healthy")
    return { bg: "rgba(111,163,131,0.12)", text: "#6FA383", dot: "#6FA383" };
  if (s === "at watch" || s === "watch")
    return { bg: "rgba(211,165,102,0.12)", text: "#D3A566", dot: "#D3A566" };
  if (s === "at risk")
    return { bg: "rgba(201,123,118,0.12)", text: "#C97B76", dot: "#C97B76" };
  return { bg: "rgba(138,135,128,0.12)", text: "#8A8780", dot: "#8A8780" };
}

/* the top accent line reads project health directly, not priority:
   healthy = positive green, at watch = amber, at risk = red,
   and an unstated/unknown health falls back to a neutral gray
   rather than guessing at a color that isn't backed by data */
function getHealthBarColor(status?: string) {
  const s = status?.toLowerCase().trim();
  if (!s) return "#56534D";
  if (s === "healthy") return "#6FA383";
  if (s === "at watch" || s === "watch") return "#D3A566";
  if (s === "at risk") return "#C97B76";
  return "#56534D";
}

/* risk → same tone system, used on the small shield badge */
function getRiskStyle(risk: string) {
  const r = risk?.toLowerCase();
  if (r === "high") return { text: "#C97B76", bg: "rgba(201,123,118,0.12)" };
  if (r === "medium") return { text: "#D3A566", bg: "rgba(211,165,102,0.12)" };
  return { text: "#6FA383", bg: "rgba(111,163,131,0.12)" };
}

/* activity type → icon + muted color; a small, distinct signal per
   kind of update so the feed reads at a glance without shouting */
function getActivityStyle(type: string) {
  switch (type?.toUpperCase()) {
    case "TASK_COMPLETED":
      return { icon: <CheckCircle2 size={12} />, color: "#6FA383" };
    case "TASK_ASSIGNED":
      return { icon: <Pin size={12} />, color: "#9EC4F2" };
    case "COMMENT":
      return { icon: <MessageCircle size={12} />, color: "#8A8780" };
    case "APPROVAL":
      return { icon: <CheckCheck size={12} />, color: "#D3A566" };
    case "BUG_FIXED":
      return { icon: <Bug size={12} />, color: "#CE7253" };
    default:
      return { icon: <Activity size={12} />, color: "#8A8780" };
  }
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

const AVATAR_TONES = ["#9EC4F2", "#CE7253", "#6FA383", "#8A8780", "#D3A566"];

/* ── metric card — same shape/spirit as the Employee page's MetricChip:
   icon up top, big number, small uppercase label underneath ── */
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
      className="flex-1 min-w-[84px] flex flex-col gap-1.5 px-3 py-2.5 rounded-[10px] transition-colors duration-150"
      style={{ background: "#201E1D", border: "1px solid #2C2C2B" }}
    >
      <span style={{ color }}>{icon}</span>
      <div>
        <p className="text-[17px] font-bold leading-none text-[#EDEBE6] tracking-[-0.01em]">
          {value}
        </p>
        <p className="text-[9.5px] text-[#56534D] mt-1 uppercase tracking-[0.06em] font-semibold">
          {label}
        </p>
      </div>
    </div>
  );
}

/* ── label + muted highlighted value, used in the lower info grid ── */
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
      <p className="text-[9.5px] uppercase tracking-[0.07em] text-[#56534D] font-semibold mb-1 flex items-center gap-1.5">
        {icon}
        {label}
      </p>
      <span
        className="inline-flex items-center px-2.5 h-[22px] rounded-[7px] text-[11.5px] font-medium max-w-full truncate"
        style={{ background: tone.bg, border: `1px solid ${tone.border}`, color: tone.text }}
      >
        {value}
      </span>
    </div>
  );
}

/* ── bottom-right action buttons, revealed on card hover ── */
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
  onClick?: (e: React.MouseEvent) => void;
}) {
  const [hov, setHov] = useState(false);
  return (
    <button
      title={label}
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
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

function MetaChip({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-[#56534D]">{icon}</span>
      <span className="text-[10.5px] text-[#56534D]">{label}</span>
      <span className="text-[10.5px] text-[#8A8780] font-medium">{value}</span>
    </div>
  );
}

function MetaDot() {
  return <span className="w-[3px] h-[3px] rounded-full bg-[#2C2C2B] flex-shrink-0" />;
}

function ProjectList({
  projects: projectsProp,
  search = "",
  statusFilter = "All Status",
  priorityFilter = "All Priority",
  departmentFilter = "All Departments",
  sortFilter = "",
  onSelectProject,
  onEditProject,
}: Props) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const sourceProjects = projectsProp && projectsProp.length > 0 ? projectsProp : projects;

  const filteredProjects = useMemo(() => {
    let list = [...sourceProjects];

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.department.toLowerCase().includes(q) ||
          p.myRole.toLowerCase().includes(q) ||
          p.connectedTeams.some((t) => t.toLowerCase().includes(q)),
      );
    }

    if (statusFilter && statusFilter !== "All Status") {
      list = list.filter((p) => p.status === statusFilter);
    }

    if (priorityFilter && priorityFilter !== "All Priority") {
      list = list.filter((p) => p.priority === priorityFilter);
    }

    if (departmentFilter && departmentFilter !== "All Departments") {
      list = list.filter((p) => p.department === departmentFilter);
    }

    switch (sortFilter) {
      case "Highest Progress":
        list.sort((a, b) => b.progress - a.progress);
        break;
      case "Lowest Progress":
        list.sort((a, b) => a.progress - b.progress);
        break;
      case "Most Tasks":
        list.sort((a, b) => b.totalTasks - a.totalTasks);
        break;
      case "Most Members":
        list.sort((a, b) => b.members - a.members);
        break;
      case "Highest Completion":
        list.sort((a, b) => b.completionRate - a.completionRate);
        break;
    }

    return list;
  }, [sourceProjects, search, statusFilter, priorityFilter, departmentFilter, sortFilter]);

  if (filteredProjects.length === 0) {
    return (
      <div className="mt-20 flex flex-col items-center justify-center text-center">
        <div className="w-14 h-14 rounded-full bg-[#201E1D] border border-[#2C2C2B] flex items-center justify-center mb-4">
          <FolderKanban size={20} className="text-[#56534D]" />
        </div>
        <p className="text-[15px] font-medium text-[#8A8780]">No projects found</p>
        <p className="text-[13px] text-[#56534D] mt-1">Try adjusting your filters</p>
      </div>
    );
  }

  return (
    <div className="mt-6 flex flex-col gap-3.5">
      {filteredProjects.map((project) => {
        const statusStyle = getStatusStyle(project.status);
        const priorityStyle = getPriorityStyle(project.priority);
        const healthStyle = getHealthStyle(project.projectHealth?.status);
        const healthBarColor = getHealthBarColor(project.projectHealth?.status);
        const riskStyle = getRiskStyle(project.risk);
        const isHovered = hoveredId === project.id;

        const visibleMembers = project.membersPreview.slice(0, 4);
        const extraMembers = project.membersPreview.length - visibleMembers.length;

        const activity = project.recentActivity ?? [];
        const totalActivity = project.activityCount ?? activity.length;
        const moreActivity = Math.max(0, totalActivity - activity.length);

        return (
          <div
            key={project.id}
            onClick={() => onSelectProject?.(project)}
            onMouseEnter={() => setHoveredId(project.id)}
            onMouseLeave={() => setHoveredId(null)}
            className="
              group relative overflow-hidden
              rounded-[16px]
              border border-[#323230]
              bg-[#1C1A19]
              hover:bg-[#201E1D]
              hover:border-[#3A3A39]
              cursor-pointer
              transition-colors duration-150
            "
          >
            {/* top accent — driven by project health, not priority:
               green when healthy, amber at watch, red at risk,
               neutral gray whenever health hasn't been reported */}
            <div className="h-[3px] w-full" style={{ background: healthBarColor, opacity: 0.8 }} />

            <div className="px-6 pt-4 pb-4">
              <div className="flex items-start gap-6 flex-wrap lg:flex-nowrap">
                {/* ── LEFT: project overview ── */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className="w-[38px] h-[38px] rounded-[10px] flex items-center justify-center shrink-0"
                        style={{ background: "rgba(158,196,242,0.10)", border: "1px solid rgba(158,196,242,0.25)" }}
                      >
                        <FolderKanban size={17} style={{ color: "#9EC4F2" }} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h3 className="text-[16.5px] font-semibold text-[#EDEBE6] tracking-[-0.01em] truncate">
                            {project.name}
                          </h3>
                          <span
                            className="px-2.5 h-[20px] rounded-[6px] inline-flex items-center gap-1.5 text-[10px] font-medium tracking-wide shrink-0"
                            style={{ background: statusStyle.bg, color: statusStyle.text }}
                          >
                            <span className="w-[5px] h-[5px] rounded-full" style={{ background: statusStyle.dot }} />
                            {statusStyle.label}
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
                        style={{ background: priorityStyle.bg, color: priorityStyle.text }}
                      >
                        {priorityStyle.label}
                      </span>
                      <span
                        className="px-2.5 h-[22px] rounded-full inline-flex items-center gap-1.5 text-[10.5px] font-medium whitespace-nowrap"
                        style={{ background: riskStyle.bg, color: riskStyle.text }}
                      >
                        <ShieldAlert size={10} />
                        {project.risk} risk
                      </span>
                    </div>
                  </div>

                  {/* milestone — name only, no progress bar; progress lives
                     in the metric cards below so this stays a quiet label */}
                  <div className="mt-3 flex items-center gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 h-[24px] rounded-[7px] text-[11px] font-medium shrink-0"
                      style={{ background: "rgba(206,114,83,0.10)", border: "1px solid rgba(206,114,83,0.22)", color: "#CE7253" }}
                    >
                      <Flag size={11} />
                      Milestone
                    </span>
                    <span className="text-[12.5px] text-[#C2BDB6] font-medium truncate">
                      {project.milestone.title}
                    </span>
                  </div>

                  {/* metric cards — same shape as the Employee page's chips:
                     icon, big number, small label, flat boxed background */}
                  <div className="flex items-stretch gap-2 mt-3.5 flex-wrap">
                    <MetricChip icon={<ListChecks size={13} />} value={project.totalTasks} label="Total" color="#9EC4F2" />
                    <MetricChip icon={<CheckCircle2 size={13} />} value={project.completedTasks} label="Completed" color="#6FA383" />
                    <MetricChip icon={<Hourglass size={13} />} value={project.activeTasks} label="Active" color="#D3A566" />
                    <MetricChip icon={<Ban size={13} />} value={project.blockedTasks} label="Blocked" color="#C97B76" />
                    <MetricChip icon={<ClipboardCheck size={13} />} value={project.pendingApprovals} label="Approvals" color="#CE7253" />
                    <MetricChip icon={<FileSearch size={13} />} value={project.pendingReviews} label="Reviews" color="#8A8780" />
                  </div>

                  <div className="h-[1px] bg-[#2C2C2B] my-3.5" />

                  {/* role + connected teams */}
                  <div className="flex items-start gap-7 flex-wrap">
                    <div className="flex gap-x-2 items-center shrink-0">
                      <p className="text-[9.5px] uppercase tracking-[0.07em] text-[#56534D] font-semibold">My Role</p>
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 h-[22px] rounded-[7px] text-[11.5px] font-medium"
                        style={{ background: "rgba(158,196,242,0.10)", border: "1px solid rgba(158,196,242,0.22)", color: "#9EC4F2" }}
                      >
                        <Users size={12} />
                        {project.myRole}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <p className="text-[9.5px] uppercase tracking-[0.07em] text-[#56534D] font-semibold mb-1.5">
                        Connected Teams
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {project.connectedTeams.map((t, i) => (
                          <span
                            key={i}
                            className="px-2.5 h-[22px] rounded-[7px] inline-flex items-center text-[11.5px] font-medium"
                            style={{ background: "rgba(138,135,128,0.10)", border: "1px solid rgba(138,135,128,0.22)", color: "#C2BDB6" }}
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="h-[1px] bg-[#2C2C2B] my-3.5" />

                  {/* info grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-3">
                    <InfoCell
                      icon={<Building2 size={11} />}
                      label="Department"
                      value={project.department}
                      tone={{ bg: "rgba(138,135,128,0.10)", border: "rgba(138,135,128,0.22)", text: "#C2BDB6" }}
                    />
                    <InfoCell
                      icon={<Wallet size={11} />}
                      label="Budget"
                      value={project.budget}
                      tone={{ bg: "rgba(206,114,83,0.10)", border: "rgba(206,114,83,0.25)", text: "#CE7253" }}
                    />
                    <InfoCell
                      icon={<Timer size={11} />}
                      label="Current Sprint"
                      value={project.currentSprint}
                      tone={{ bg: "rgba(158,196,242,0.10)", border: "rgba(158,196,242,0.25)", text: "#9EC4F2" }}
                    />
                    <InfoCell
                      icon={<Rocket size={11} />}
                      label="Deployment"
                      value={project.deploymentStatus}
                      tone={{ bg: "rgba(211,165,102,0.10)", border: "rgba(211,165,102,0.25)", text: "#D3A566" }}
                    />
                    <InfoCell
                      icon={<CalendarCheck2 size={11} />}
                      label="Est. Completion"
                      value={project.estimatedCompletion}
                      tone={{ bg: "rgba(111,163,131,0.10)", border: "rgba(111,163,131,0.22)", text: "#6FA383" }}
                    />
                    <InfoCell
                      icon={<CalendarPlus size={11} />}
                      label="Created"
                      value={project.createdAt}
                      tone={{ bg: "rgba(138,135,128,0.10)", border: "rgba(138,135,128,0.22)", text: "#C2BDB6" }}
                    />
                  </div>

                  {/* recent activity — bottom-left, gives the card a pulse.
                     Each row: type icon + who + what + when, all muted so
                     it reads as ambient context rather than competing with
                     the metrics above. Closes with a count + a hint to open
                     the full history instead of dumping it all here. */}
                  {activity.length > 0 && (
                    <>
                      <div className="h-[1px] bg-[#2C2C2B] my-3.5" />
                      <div>
                        <p className="text-[9.5px] uppercase tracking-[0.07em] text-[#56534D] font-semibold mb-2 flex items-center gap-1.5">
                          <Activity size={11} />
                          Recent Activity
                        </p>
                        <div className="flex flex-col gap-1.5">
                          {activity.map((item, i) => {
                            const aStyle = getActivityStyle(item.type);
                            return (
                              <div key={i} className="flex items-start gap-2">
                                <span
                                  className="w-[20px] h-[20px] rounded-[6px] flex items-center justify-center shrink-0 mt-[1px]"
                                  style={{ background: `${aStyle.color}1A`, color: aStyle.color }}
                                >
                                  {aStyle.icon}
                                </span>
                                <p className="text-[12px] text-[#9C9689] leading-snug min-w-0">
                                  <span className="text-[#C2BDB6] font-medium">{item.user}</span>{" "}
                                  <span className="text-[#7A756E]">{item.action}</span>{" "}
                                  <span className="text-[#C2BDB6] font-medium">{item.target}</span>{" "}
                                  <span className="text-[#56534D]">· {item.time}</span>
                                </p>
                              </div>
                            );
                          })}
                        </div>

                        {moreActivity > 0 && (
                          <div className="mt-2 pt-2" style={{ borderTop: "1px dashed #2C2C2B" }}>
                            <p className="text-[11px] text-[#56534D] font-medium">
                              +{moreActivity} more update{moreActivity === 1 ? "" : "s"}
                            </p>
                            <p className="mt-1 flex items-center gap-1 text-[10.5px] text-[#56534D] leading-relaxed">
                              <ArrowUpRight size={10} className="shrink-0" />
                              Open this project and visit the Activity tab to view the complete activity history.
                            </p>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* ── RIGHT: control panel — health, top performer,
                     member preview, momentum ── */}
                <div
                  className="w-full lg:w-[276px] shrink-0 rounded-[13px] border border-[#2C2C2B] bg-[#201E1D] px-4 py-3.5 flex flex-col gap-3"
                >
                  {/* project health leads the panel — a manager scans this first */}
                  <div>
                    <p className="text-[9.5px] uppercase tracking-[0.07em] text-[#56534D] font-semibold mb-1.5 flex items-center gap-1.5">
                      <HeartPulse size={11} />
                      Project Health
                    </p>
                    <span
                      className="inline-flex items-center gap-1.5 px-2 h-[20px] rounded-[6px] text-[10.5px] font-medium mb-1.5"
                      style={{ background: healthStyle.bg, color: healthStyle.text }}
                    >
                      <span className="w-[5px] h-[5px] rounded-full" style={{ background: healthStyle.dot }} />
                      {project.projectHealth?.status || "Not reported"}
                    </span>
                    <p className="text-[11.5px] text-[#8A8780] leading-relaxed">
                      {project.projectHealth?.message || "No health update logged for this project yet."}
                    </p>
                  </div>

                  <div className="h-[1px] bg-[#2C2C2B]" />

                  {/* top performer */}
                  <div>
                    <p className="text-[9.5px] uppercase tracking-[0.07em] text-[#56534D] font-semibold mb-1.5 flex items-center gap-1.5">
                      <Trophy size={11} />
                      Top Performer
                    </p>
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-[32px] h-[32px] rounded-full border flex items-center justify-center shrink-0"
                        style={{ background: "rgba(206,114,83,0.12)", borderColor: "rgba(206,114,83,0.30)" }}
                      >
                        <span className="text-[10px] font-bold" style={{ color: "#CE7253" }}>
                          {getInitials(project.topPerformer.name)}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[12.5px] font-medium text-[#EDEBE6] truncate">{project.topPerformer.name}</p>
                        <p className="text-[10.5px] text-[#56534D] truncate">{project.topPerformer.role}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      <span className="px-2 h-[20px] rounded-[6px] flex items-center text-[10px] font-medium" style={{ background: "rgba(111,163,131,0.12)", color: "#6FA383" }}>
                        {project.topPerformer.completedTasks} tasks
                      </span>
                      <span className="px-2 h-[20px] rounded-[6px] flex items-center text-[10px] font-medium" style={{ background: "rgba(158,196,242,0.12)", color: "#9EC4F2" }}>
                        {project.topPerformer.completionRate}%
                      </span>
                    </div>
                  </div>

                  <div className="h-[1px] bg-[#2C2C2B]" />

                  {/* member preview — first 4, then a +N badge */}
                  <div>
                    <p className="text-[9.5px] uppercase tracking-[0.07em] text-[#56534D] font-semibold mb-1.5 flex items-center gap-1.5">
                      <Users2 size={11} />
                      Member Preview
                    </p>
                    <div className="flex flex-col gap-2">
                      {visibleMembers.map((mate, i) => {
                        const tone = AVATAR_TONES[i % AVATAR_TONES.length];
                        return (
                          <div key={i} className="flex items-center gap-2">
                            <div
                              className="w-[24px] h-[24px] rounded-full border flex items-center justify-center shrink-0"
                              style={{ background: `${tone}1F`, borderColor: `${tone}45` }}
                            >
                              <span className="text-[8.5px] font-bold" style={{ color: tone }}>
                                {getInitials(mate.name)}
                              </span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-[11.5px] font-medium text-[#EDEBE6] truncate">{mate.name}</p>
                                {typeof mate.progress === "number" && (
                                  <span className="text-[9.5px] text-[#56534D] tabular-nums shrink-0">{mate.progress}%</span>
                                )}
                              </div>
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
                            <span className="text-[8.5px] font-semibold text-[#8A8780]">+{extraMembers}</span>
                          </div>
                          <span className="text-[11px] text-[#56534D]">
                            {extraMembers} more {extraMembers === 1 ? "member" : "members"}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="h-[1px] bg-[#2C2C2B]" />

                  {/* momentum — velocity + focus today, side by side */}
                  <div>
                    <p className="text-[9.5px] uppercase tracking-[0.07em] text-[#56534D] font-semibold mb-1.5 flex items-center gap-1.5">
                      <Activity size={11} />
                      Momentum
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-[8px] px-2.5 py-2" style={{ background: "#1C1A19", border: "1px solid #2C2C2B" }}>
                        <span className="flex items-center gap-1.5 text-[#D3A566]">
                          <Zap size={11} />
                          <span className="text-[13px] font-bold text-[#EDEBE6] tabular-nums">{project.weeklyVelocity}</span>
                        </span>
                        <p className="text-[9px] text-[#56534D] uppercase tracking-[0.05em] font-semibold mt-1">
                          Tasks / week
                        </p>
                      </div>
                      <div className="rounded-[8px] px-2.5 py-2" style={{ background: "#1C1A19", border: "1px solid #2C2C2B" }}>
                        <span className="flex items-center gap-1.5 text-[#9EC4F2]">
                          <Clock size={11} />
                          <span className="text-[13px] font-bold text-[#EDEBE6] tabular-nums">{project.focusToday}</span>
                        </span>
                        <p className="text-[9px] text-[#56534D] uppercase tracking-[0.05em] font-semibold mt-1">
                          Focus today
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── FOOTER: meta + action buttons ── */}
              <div className="h-[1px] bg-[#2C2C2B] my-3.5" />
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  <MetaChip icon={<Clock size={9} />} label="Updated" value={project.lastUpdate} />
                  <MetaDot />
                  <MetaChip icon={<Hash size={9} />} label="ID" value={project.id.split("_").slice(-1)[0]} />
                  <MetaDot />
                  <MetaChip icon={<Users2 size={9} />} label="Members" value={`${project.members} people`} />
                  <MetaDot />
                  <MetaChip icon={<CheckCircle2 size={9} />} label="Completion" value={`${project.completionRate}%`} />
                </div>

                <div className="flex items-center gap-1 flex-shrink-0">
                  <ActionBtn
                    icon={<Eye size={12} />}
                    label="View"
                    visible={isHovered}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectProject?.(project);
                    }}
                  />
                  <ActionBtn
                    icon={<Pencil size={12} />}
                    label="Edit"
                    visible={isHovered}
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditProject?.(project);
                    }}
                  />
                  <ActionBtn icon={<PauseCircle size={12} />} label="Pause" visible={isHovered} danger />
                  <ActionBtn icon={<MoreHorizontal size={12} />} label="More" visible={isHovered} />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default ProjectList;