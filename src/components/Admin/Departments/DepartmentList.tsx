"use client";

import React from "react";
import {
  Building2,
  Users2,
  UsersRound,
  FolderKanban,
  ListChecks,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  Crown,
  Wallet,
  Target,
  CalendarPlus,
  Gauge,
  Star,
  Mail,
  Clock,
  ShieldCheck,
  ShieldAlert,
  Megaphone,
  ClipboardCheck,
  BarChart3,
  ArrowUpRight,
  Sparkles,
  UserPlus,
  UserMinus,
  Briefcase,
  Cpu,
  Settings,
  Activity,
  TrendingUp,
} from "lucide-react";

/* ─────────────────────────────────────────────────────────
   ADMIN DEPARTMENT — dummy data only, no hook (wire the hook
   back in later; this keeps the component runnable now).

   Dropped `color` from the interface — every role view shares
   one fixed muted palette, so a per-department custom colour
   was dead weight. Everything else earns its place here.
───────────────────────────────────────────────────────── */

export interface AdminDepartment {
  id: string;
  name: string;
  description: string;
  icon: string;
  status: "ACTIVE" | "INACTIVE";

  departmentHead: {
    id: string;
    name: string;
    avatar: string;
    email: string;
    designation: string;
  };

  totalEmployees: number;
  totalManagers: number;
  totalTeams: number;
  totalProjects: number;

  openPositions: number;
  newEmployeesThisMonth: number;
  resignedEmployeesThisMonth: number;

  totalTasks: number;
  queuedTasks: number;
  committedTasks: number;
  inFocusTasks: number;
  pausedTasks: number;
  proofSubmittedTasks: number;
  blockedTasks: number;
  rejectedTasks: number;
  verifiedTasks: number;
  closedTasks: number;

  productivity: number;
  qualityScore: number;
  completionRate: number;
  onTimeRate: number;
  utilization: number;
  departmentHealth: number;

  budget: {
    total: string;
    spent: string;
    remaining: string;
    nextQuarter: string;
  };

  goals: { id: string; title: string; progress: number }[];

  teams: {
    id: string;
    name: string;
    manager: string;
    members: number;
    activeProjects: number;
    productivity: number;
    health: number;
  }[];

  managers: {
    id: string;
    name: string;
    designation: string;
    avatar: string;
    employees: number;
    teams: number;
    productivity: number;
    quality: number;
  }[];

  projects: {
    id: string;
    name: string;
    manager: string;
    status: "Planning" | "Active" | "Completed";
    progress: number;
    members: number;
    budget: string;
  }[];

  technologies: string[];
  risks: string[];
  aiInsights: string[];

  announcements: { id: string; title: string; date: string }[];
  recentActivity: { id: string; text: string; time: string }[];

  createdAt: string;
}

export const dummyAdminDepartments: AdminDepartment[] = [
  {
    id: "DEPT-001",
    name: "Engineering",
    description:
      "Responsible for designing, building and maintaining all software products company-wide.",
    icon: "💻",
    status: "ACTIVE",

    departmentHead: {
      id: "USR-001",
      name: "Rahul Shah",
      avatar: "/avatars/rahul.png",
      email: "rahul@argus.ai",
      designation: "Head of Engineering",
    },

    totalEmployees: 62,
    totalManagers: 4,
    totalTeams: 5,
    totalProjects: 8,

    openPositions: 3,
    newEmployeesThisMonth: 5,
    resignedEmployeesThisMonth: 1,

    totalTasks: 286,
    queuedTasks: 18,
    committedTasks: 39,
    inFocusTasks: 27,
    pausedTasks: 9,
    proofSubmittedTasks: 21,
    blockedTasks: 4,
    rejectedTasks: 3,
    verifiedTasks: 139,
    closedTasks: 26,

    productivity: 91,
    qualityScore: 4.8,
    completionRate: 94,
    onTimeRate: 89,
    utilization: 87,
    departmentHealth: 95,

    budget: {
      total: "£1.8M",
      spent: "£1.21M",
      remaining: "£590K",
      nextQuarter: "£1.95M",
    },

    goals: [
      { id: "GOAL-1", title: "Complete Argus Workforce OS MVP", progress: 86 },
      {
        id: "GOAL-2",
        title: "Reduce average task completion time",
        progress: 72,
      },
      { id: "GOAL-3", title: "Achieve 95% on-time delivery", progress: 91 },
    ],

    teams: [
      {
        id: "TEAM-001",
        name: "Backend Engineering",
        manager: "Rahul Shah",
        members: 14,
        activeProjects: 3,
        productivity: 94,
        health: 96,
      },
      {
        id: "TEAM-002",
        name: "Frontend Engineering",
        manager: "Emily Brown",
        members: 12,
        activeProjects: 2,
        productivity: 90,
        health: 91,
      },
      {
        id: "TEAM-003",
        name: "Mobile Engineering",
        manager: "David Wilson",
        members: 10,
        activeProjects: 1,
        productivity: 88,
        health: 84,
      },
      {
        id: "TEAM-004",
        name: "DevOps",
        manager: "Priya Patel",
        members: 8,
        activeProjects: 1,
        productivity: 92,
        health: 93,
      },
      {
        id: "TEAM-005",
        name: "QA Engineering",
        manager: "Ryan Cooper",
        members: 18,
        activeProjects: 1,
        productivity: 86,
        health: 79,
      },
    ],

    managers: [
      {
        id: "USR-001",
        name: "Rahul Shah",
        designation: "Engineering Manager",
        avatar: "/avatars/rahul.png",
        employees: 26,
        teams: 2,
        productivity: 94,
        quality: 4.9,
      },
      {
        id: "USR-002",
        name: "Priya Patel",
        designation: "Engineering Manager",
        avatar: "/avatars/priya.png",
        employees: 14,
        teams: 1,
        productivity: 92,
        quality: 4.7,
      },
      {
        id: "USR-003",
        name: "Emily Brown",
        designation: "Engineering Manager",
        avatar: "/avatars/emily.png",
        employees: 12,
        teams: 1,
        productivity: 90,
        quality: 4.6,
      },
      {
        id: "USR-004",
        name: "David Wilson",
        designation: "Engineering Manager",
        avatar: "/avatars/david.png",
        employees: 10,
        teams: 1,
        productivity: 88,
        quality: 4.5,
      },
    ],

    projects: [
      {
        id: "PROJ-001",
        name: "Argus Workforce OS",
        manager: "Rahul Shah",
        status: "Active",
        progress: 86,
        members: 18,
        budget: "£420K",
      },
      {
        id: "PROJ-002",
        name: "Admin Console",
        manager: "Emily Brown",
        status: "Active",
        progress: 68,
        members: 10,
        budget: "£210K",
      },
      {
        id: "PROJ-003",
        name: "HR Core",
        manager: "Priya Patel",
        status: "Planning",
        progress: 12,
        members: 12,
        budget: "£180K",
      },
      {
        id: "PROJ-004",
        name: "Billing Platform",
        manager: "David Wilson",
        status: "Completed",
        progress: 100,
        members: 8,
        budget: "£150K",
      },
    ],

    technologies: [
      "React",
      "Next.js",
      "TypeScript",
      "Node.js",
      "MongoDB",
      "Docker",
      "AWS",
      "OpenAI",
    ],

    risks: [
      "Two senior engineers rotating off Billing Platform next month",
      "QA Engineering health score dropped 6 points this quarter",
      "Cloudinary vendor contract renews in 30 days",
    ],

    aiInsights: [
      "Task completion velocity is up 12% since adopting async proof review",
      "QA Engineering's dip in health correlates with rising blocked-task count",
      "Recommend redistributing 8 queued tasks from Backend to Platform to balance load",
    ],

    announcements: [
      {
        id: "ANN-001",
        title: "Engineering Town Hall this Friday at 4 PM",
        date: "Today",
      },
      {
        id: "ANN-002",
        title: "Sprint Planning starts Monday",
        date: "Tomorrow",
      },
      {
        id: "ANN-003",
        title: "New coding standards published",
        date: "3 days ago",
      },
    ],

    recentActivity: [
      {
        id: "ACT-001",
        text: "Backend Engineering completed 14 tasks today.",
        time: "15 min ago",
      },
      {
        id: "ACT-002",
        text: "Rahul Shah approved 8 submitted tasks.",
        time: "1 hour ago",
      },
      {
        id: "ACT-003",
        text: "Authentication Middleware reached 95% completion.",
        time: "Today",
      },
      {
        id: "ACT-004",
        text: "New Backend Engineer joined the department.",
        time: "Yesterday",
      },
    ],

    createdAt: "2025-08-15",
  },
];

/* ─────────────────────────────────────────────────────────
   COLOUR PSYCHOLOGY — carried over and extended for Admin.

   #9EC4F2  blue   → structural authority: teams, org data.
   #CE7253  clay   → financial / leadership weight.
   #6FA383  green  → healthy, resolved, growing (new hires).
   #D3A566  amber  → needs attention soon (open roles, review).
   #C97B76  red    → reserved for real risk: blocked, rejected,
                     resignations, and the risk banner itself.
───────────────────────────────────────────────────────── */

interface Props {
  departments?: AdminDepartment[];
  search?: string;
  status?: string;
  head?: string;
  sort?: string;
  onView?: (department: AdminDepartment) => void;
  onManageTeams?: (department: AdminDepartment) => void;
  onViewReports?: (department: AdminDepartment) => void;
  onEditDepartment?: (department: AdminDepartment) => void;
}

function getStatusStyle(status: string) {
  switch (status?.toUpperCase()) {
    case "ACTIVE":
      return { bg: "rgba(111,163,131,0.12)", text: "#6FA383", label: "Active" };
    case "INACTIVE":
      return {
        bg: "rgba(201,123,118,0.12)",
        text: "#C97B76",
        label: "Inactive",
      };
    default:
      return { bg: "rgba(138,135,128,0.12)", text: "#8A8780", label: status };
  }
}

function getProjectStatusStyle(status: string) {
  switch (status) {
    case "Active":
      return { bg: "rgba(111,163,131,0.12)", text: "#6FA383" };
    case "Planning":
      return { bg: "rgba(211,165,102,0.12)", text: "#D3A566" };
    case "Completed":
      return { bg: "rgba(138,135,128,0.12)", text: "#8A8780" };
    default:
      return { bg: "rgba(138,135,128,0.12)", text: "#8A8780" };
  }
}

function getScoreColor(value: number, max: number) {
  const pct = (value / max) * 100;
  if (pct >= 75) return "#6FA383";
  if (pct >= 50) return "#D3A566";
  return "#C97B76";
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function ProgressRing({
  value,
  color,
  size = 62,
}: {
  value: number;
  color: string;
  size?: number;
}) {
  const stroke = size >= 62 ? 6 : 5;
  const radius = size / 2 - stroke;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;
  const c = size / 2;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={c}
          cy={c}
          r={radius}
          fill="transparent"
          stroke="#2C2C2B"
          strokeWidth={stroke}
        />
        <circle
          cx={c}
          cy={c}
          r={radius}
          fill="transparent"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-[12px] font-bold" style={{ color }}>
          {value}%
        </span>
      </div>
    </div>
  );
}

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
      className="flex-1 min-w-[100px] flex flex-col gap-2 px-3.5 py-3 rounded-[11px]"
      style={{ background: "#201E1D", border: "1px solid #2C2C2B" }}
    >
      <span style={{ color }}>{icon}</span>
      <div>
        <p className="text-[19px] font-bold leading-none text-[#EDEBE6] tracking-[-0.01em]">
          {value}
        </p>
        <p className="text-[9.5px] text-[#56534D] mt-1.5 uppercase tracking-[0.06em] font-semibold">
          {label}
        </p>
      </div>
    </div>
  );
}

function AttentionChip({
  icon,
  value,
  label,
  color,
}: {
  icon: React.ReactNode;
  value: number;
  label: string;
  color: string;
}) {
  return (
    <div
      className="flex items-center gap-2.5 px-3.5 h-[42px] rounded-[10px] flex-1 min-w-[140px]"
      style={{ background: `${color}14`, border: `1px solid ${color}35` }}
    >
      <span style={{ color }}>{icon}</span>
      <span className="text-[13px] font-bold" style={{ color }}>
        {value}
      </span>
      <span className="text-[11px] text-[#8A8780] font-medium">{label}</span>
    </div>
  );
}

function SectionLabel({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <p className="text-[9.5px] uppercase tracking-[0.06em] text-[#56534D] font-semibold mb-2.5 flex items-center gap-1.5">
      {icon}
      {children}
    </p>
  );
}

const PIPELINE_STAGES = (d: AdminDepartment) => [
  { key: "queued", value: d.queuedTasks, color: "#56534D", label: "Queued" },
  {
    key: "committed",
    value: d.committedTasks,
    color: "#8A8780",
    label: "Committed",
  },
  {
    key: "inFocus",
    value: d.inFocusTasks,
    color: "#9EC4F2",
    label: "In Focus",
  },
  { key: "paused", value: d.pausedTasks, color: "#D3A566", label: "Paused" },
  {
    key: "proof",
    value: d.proofSubmittedTasks,
    color: "#D3A566",
    label: "Proof",
  },
  { key: "blocked", value: d.blockedTasks, color: "#C97B76", label: "Blocked" },
  {
    key: "rejected",
    value: d.rejectedTasks,
    color: "#C97B76",
    label: "Rejected",
  },
  {
    key: "verified",
    value: d.verifiedTasks,
    color: "#6FA383",
    label: "Verified",
  },
  { key: "closed", value: d.closedTasks, color: "#56534D", label: "Closed" },
];

function DepartmentList({
  departments,
  search = "",
  status = "All Status",
  head = "All Heads",
  sort = "Recently Created",
  onView,
  onManageTeams = (d) =>
    console.log("Manage Teams clicked — wire up a route:", d.name),
  onViewReports = (d) =>
    console.log("View Reports clicked — wire up a route:", d.name),
  onEditDepartment = (d) =>
    console.log("Edit Department clicked — wire up a route:", d.name),
}: Props) {
  const source =
    departments && departments.length > 0 ? departments : dummyAdminDepartments;

  let filtered = [...source];

  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.departmentHead.name.toLowerCase().includes(q),
    );
  }
  if (status && status !== "All Status") {
    filtered = filtered.filter((d) => d.status === status);
  }
  if (head && head !== "All Heads") {
    filtered = filtered.filter((d) => d.departmentHead.name === head);
  }
  if (sort === "Most Employees")
    filtered.sort((a, b) => b.totalEmployees - a.totalEmployees);
  if (sort === "Highest Productivity")
    filtered.sort((a, b) => b.productivity - a.productivity);
  if (sort === "Recently Created")
    filtered.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

  if (filtered.length === 0) {
    return (
      <div className="mt-20 flex flex-col items-center justify-center text-center">
        <div className="w-14 h-14 rounded-full bg-[#201E1D] border border-[#2C2C2B] flex items-center justify-center mb-4">
          <Building2 size={20} className="text-[#56534D]" />
        </div>
        <p className="text-[15px] font-medium text-[#8A8780]">
          No departments found
        </p>
        <p className="text-[13px] text-[#56534D] mt-1">
          Try adjusting your filters
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {filtered.map((dept) => {
        const statusStyle = getStatusStyle(dept.status);
        const healthColor = getScoreColor(dept.departmentHealth, 100);
        const utilizationColor = getScoreColor(dept.utilization, 100);
        const stages = PIPELINE_STAGES(dept);
        const needsAttention =
          dept.blockedTasks + dept.rejectedTasks + dept.proofSubmittedTasks;
        const netHeadcount =
          dept.newEmployeesThisMonth - dept.resignedEmployeesThisMonth;

        return (
          <div
            key={dept.id}
            onClick={() => onView?.(dept)}
            className="
              group relative
              rounded-[22px]
              border border-[#403D33]
              bg-[#201D1A]
              hover:bg-[#242018]
              hover:border-[#4C4938]
              px-9 py-9
              cursor-pointer
              transition-colors duration-150
              overflow-hidden
            "
          >
            {/* ── header ── */}
            <div className="flex items-start gap-4">
              <div
                className="w-[52px] h-[52px] rounded-[14px] flex items-center justify-center shrink-0 text-[23px]"
                style={{
                  background: "rgba(158,196,242,0.10)",
                  border: "1px solid rgba(158,196,242,0.28)",
                }}
              >
                {dept.icon}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5 flex-wrap mb-1.5">
                  <h3 className="text-[20px] font-semibold text-[#EDEBE6] tracking-[-0.01em] truncate">
                    {dept.name}
                  </h3>
                  <span
                    className="px-2.5 h-[22px] rounded-[6px] flex items-center text-[10.5px] font-medium tracking-wide shrink-0"
                    style={{
                      background: statusStyle.bg,
                      color: statusStyle.text,
                    }}
                  >
                    {statusStyle.label}
                  </span>
                  <span
                    className="px-2.5 h-[22px] rounded-[6px] flex items-center gap-1.5 text-[10.5px] font-semibold shrink-0"
                    style={{
                      background: "rgba(206,114,83,0.12)",
                      color: "#CE7253",
                      border: "1px solid rgba(206,114,83,0.28)",
                    }}
                  >
                    <ShieldCheck size={11} />
                    Admin Control
                  </span>
                </div>

                <p className="text-[13px] text-[#6B6560] leading-relaxed max-w-[600px] mb-2">
                  {dept.description}
                </p>

                <div className="flex items-center gap-1.5 text-[11.5px] text-[#8A8780]">
                  <Crown size={11} style={{ color: "#CE7253" }} />
                  Head:{" "}
                  <span className="text-[#C2BDB6] font-medium">
                    {dept.departmentHead.name}
                  </span>
                  <span className="text-[#56534D]">
                    · {dept.departmentHead.designation}
                  </span>
                  <a
                    href={`mailto:${dept.departmentHead.email}`}
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-1 text-[#9EC4F2] ml-1"
                  >
                    <Mail size={10} />
                    {dept.departmentHead.email}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="flex flex-col items-center gap-1">
                  <ProgressRing
                    value={dept.departmentHealth}
                    color={healthColor}
                    size={62}
                  />
                  <span className="text-[9px] uppercase tracking-[0.05em] text-[#56534D] font-semibold">
                    Health
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <ProgressRing
                    value={dept.utilization}
                    color={utilizationColor}
                    size={62}
                  />
                  <span className="text-[9px] uppercase tracking-[0.05em] text-[#56534D] font-semibold">
                    Utilization
                  </span>
                </div>
              </div>
            </div>

            {/* ── risk banner: admin-only, appears before anything else matters ── */}
            {dept.risks.length > 0 && (
              <div
                className="mt-5 px-4 py-3 rounded-[12px] flex items-start gap-2.5"
                style={{
                  background: "rgba(201,123,118,0.08)",
                  border: "1px solid rgba(201,123,118,0.28)",
                }}
              >
                <ShieldAlert
                  size={16}
                  className="mt-[1px] shrink-0"
                  style={{ color: "#C97B76" }}
                />
                <div className="min-w-0 flex-1">
                  <p
                    className="text-[10px] uppercase tracking-[0.06em] font-semibold mb-1.5"
                    style={{ color: "#C97B76" }}
                  >
                    {dept.risks.length} Active Risk
                    {dept.risks.length === 1 ? "" : "s"}
                  </p>
                  <div className="flex flex-col gap-1">
                    {dept.risks.map((r, i) => (
                      <p
                        key={i}
                        className="text-[12px] text-[#D6B3AF] leading-snug"
                      >
                        {r}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── hiring snapshot: admin-only workforce planning row ── */}
            <div className="flex items-stretch gap-2.5 mt-5 flex-wrap">
              <AttentionChip
                icon={<Briefcase size={15} />}
                value={dept.openPositions}
                label="open positions"
                color="#D3A566"
              />
              <AttentionChip
                icon={<UserPlus size={15} />}
                value={dept.newEmployeesThisMonth}
                label="new hires this month"
                color="#6FA383"
              />
              <AttentionChip
                icon={<UserMinus size={15} />}
                value={dept.resignedEmployeesThisMonth}
                label="resigned this month"
                color="#C97B76"
              />
              <div
                className="flex items-center gap-2.5 px-3.5 h-[42px] rounded-[10px] flex-1 min-w-[140px]"
                style={{
                  background: "rgba(158,196,242,0.08)",
                  border: "1px solid rgba(158,196,242,0.25)",
                }}
              >
                <TrendingUp size={15} style={{ color: "#9EC4F2" }} />
                <span
                  className="text-[13px] font-bold"
                  style={{ color: netHeadcount >= 0 ? "#6FA383" : "#C97B76" }}
                >
                  {netHeadcount >= 0 ? "+" : ""}
                  {netHeadcount}
                </span>
                <span className="text-[11px] text-[#8A8780] font-medium">
                  net headcount
                </span>
              </div>
            </div>

            {/* ── kpi strip ── */}
            <div className="flex items-stretch gap-2.5 mt-4 flex-wrap">
              <MetricChip
                icon={<Gauge size={14} />}
                value={`${dept.productivity}%`}
                label="Productivity"
                color="#9EC4F2"
              />
              <MetricChip
                icon={<CheckCircle2 size={14} />}
                value={`${dept.completionRate}%`}
                label="Completion"
                color="#6FA383"
              />
              <MetricChip
                icon={<Clock size={14} />}
                value={`${dept.onTimeRate}%`}
                label="On-Time"
                color="#D3A566"
              />
              <MetricChip
                icon={<Star size={14} />}
                value={dept.qualityScore.toFixed(1)}
                label="Quality"
                color="#D3A566"
              />
              <MetricChip
                icon={<Users2 size={14} />}
                value={dept.totalEmployees}
                label="Employees"
                color="#CE7253"
              />
            </div>

            {/* ── task pipeline ── */}
            <div className="mt-5">
              <div className="flex items-center justify-between mb-2">
                <SectionLabel icon={<BarChart3 size={11} />}>
                  Task Pipeline · {dept.totalTasks} total
                </SectionLabel>
                <p className="text-[10.5px] text-[#56534D]">
                  {needsAttention} need action
                </p>
              </div>
              <div className="w-full h-[8px] rounded-full overflow-hidden flex bg-[#2C2C2B]">
                {stages.map((s) => (
                  <div
                    key={s.key}
                    style={{
                      width: `${(s.value / dept.totalTasks) * 100}%`,
                      background: s.color,
                    }}
                    title={`${s.label}: ${s.value}`}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-x-3.5 gap-y-1 mt-2">
                {stages.map((s) => (
                  <span
                    key={s.key}
                    className="flex items-center gap-1.5 text-[10.5px] text-[#8A8780]"
                  >
                    <span
                      className="w-[6px] h-[6px] rounded-full shrink-0"
                      style={{ background: s.color }}
                    />
                    {s.label} {s.value}
                  </span>
                ))}
              </div>
            </div>

            <div className="h-[1px] bg-[#2C2C2B] my-6" />

            {/* ── budget: current + forecast, side by side ── */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-6">
              <div
                className="px-3.5 py-3 rounded-[11px]"
                style={{ background: "#201E1D", border: "1px solid #2C2C2B" }}
              >
                <p className="text-[9.5px] uppercase tracking-[0.06em] text-[#56534D] font-semibold mb-1.5 flex items-center gap-1.5">
                  <Wallet size={10} /> Total Budget
                </p>
                <p className="text-[15px] font-bold text-[#EDEBE6]">
                  {dept.budget.total}
                </p>
              </div>
              <div
                className="px-3.5 py-3 rounded-[11px]"
                style={{ background: "#201E1D", border: "1px solid #2C2C2B" }}
              >
                <p className="text-[9.5px] uppercase tracking-[0.06em] text-[#56534D] font-semibold mb-1.5">
                  Spent
                </p>
                <p
                  className="text-[15px] font-bold"
                  style={{ color: "#CE7253" }}
                >
                  {dept.budget.spent}
                </p>
              </div>
              <div
                className="px-3.5 py-3 rounded-[11px]"
                style={{ background: "#201E1D", border: "1px solid #2C2C2B" }}
              >
                <p className="text-[9.5px] uppercase tracking-[0.06em] text-[#56534D] font-semibold mb-1.5">
                  Remaining
                </p>
                <p
                  className="text-[15px] font-bold"
                  style={{ color: "#6FA383" }}
                >
                  {dept.budget.remaining}
                </p>
              </div>
              <div
                className="px-3.5 py-3 rounded-[11px]"
                style={{
                  background: "rgba(158,196,242,0.08)",
                  border: "1px solid rgba(158,196,242,0.25)",
                }}
              >
                <p
                  className="text-[9.5px] uppercase tracking-[0.06em] font-semibold mb-1.5 flex items-center gap-1.5"
                  style={{ color: "#9EC4F2" }}
                >
                  <TrendingUp size={10} /> Next Quarter
                </p>
                <p
                  className="text-[15px] font-bold"
                  style={{ color: "#9EC4F2" }}
                >
                  {dept.budget.nextQuarter}
                </p>
              </div>
            </div>

            {/* ── three-column simultaneous oversight: teams | managers | projects ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* teams */}
              <div>
                <SectionLabel icon={<UsersRound size={11} />}>
                  Teams · {dept.totalTeams}
                </SectionLabel>
                <div className="flex flex-col gap-2">
                  {dept.teams.map((t) => (
                    <div
                      key={t.id}
                      className="px-3 py-2.5 rounded-[10px] flex flex-col gap-1.5"
                      style={{
                        background: "#201E1D",
                        border: "1px solid #2C2C2B",
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-medium text-[#EDEBE6] truncate">
                          {t.name}
                        </span>
                        <span
                          className="text-[10.5px] font-bold shrink-0"
                          style={{ color: getScoreColor(t.health, 100) }}
                        >
                          {t.health}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-[#8A8780]">
                        <span>{t.members} members</span>
                        <span>{t.activeProjects} proj</span>
                        <span
                          style={{ color: getScoreColor(t.productivity, 100) }}
                        >
                          {t.productivity}% prod
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* managers */}
              <div>
                <SectionLabel icon={<Users2 size={11} />}>
                  Managers · {dept.totalManagers}
                </SectionLabel>
                <div className="flex flex-col gap-2">
                  {dept.managers.map((m) => (
                    <div
                      key={m.id}
                      className="px-3 py-2.5 rounded-[10px] flex items-center gap-2.5"
                      style={{
                        background: "#201E1D",
                        border: "1px solid #2C2C2B",
                      }}
                    >
                      <div
                        className="w-[26px] h-[26px] rounded-full border flex items-center justify-center shrink-0"
                        style={{
                          background: "rgba(158,196,242,0.12)",
                          borderColor: "rgba(158,196,242,0.28)",
                        }}
                      >
                        <span
                          className="text-[9px] font-bold"
                          style={{ color: "#9EC4F2" }}
                        >
                          {getInitials(m.name)}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[12px] font-medium text-[#EDEBE6] truncate">
                          {m.name}
                        </p>
                        <p className="text-[10px] text-[#56534D] truncate">
                          {m.teams}t · {m.employees}e · {m.quality.toFixed(1)}★
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* projects */}
              <div>
                <SectionLabel icon={<FolderKanban size={11} />}>
                  Projects · {dept.totalProjects}
                </SectionLabel>
                <div className="flex flex-col gap-2">
                  {dept.projects.map((p) => {
                    const pStyle = getProjectStatusStyle(p.status);
                    return (
                      <div
                        key={p.id}
                        className="px-3 py-2.5 rounded-[10px] flex flex-col gap-1.5"
                        style={{
                          background: "#201E1D",
                          border: "1px solid #2C2C2B",
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12px] font-medium text-[#EDEBE6] truncate">
                            {p.name}
                          </span>
                          <span
                            className="px-1.5 h-[17px] rounded-[5px] flex items-center text-[9px] font-medium shrink-0"
                            style={{
                              background: pStyle.bg,
                              color: pStyle.text,
                            }}
                          >
                            {p.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-full h-[4px] rounded-full bg-[#2C2C2B] overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${p.progress}%`,
                                background: getScoreColor(p.progress, 100),
                              }}
                            />
                          </div>
                          <span className="text-[10px] text-[#56534D] shrink-0">
                            {p.progress}%
                          </span>
                        </div>
                        <p className="text-[10px] text-[#56534D]">
                          {p.budget} · {p.members} members
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="h-[1px] bg-[#2C2C2B] my-6" />

            {/* ── AI insights: distinct, quietly highlighted, admin-tier only ── */}
            <div
              className="rounded-[14px] px-4 py-4 mb-6"
              style={{
                background: "rgba(158,196,242,0.06)",
                border: "1px solid rgba(158,196,242,0.22)",
              }}
            >
              <p
                className="text-[10px] uppercase tracking-[0.06em] font-semibold mb-2.5 flex items-center gap-1.5"
                style={{ color: "#9EC4F2" }}
              >
                <Sparkles size={12} />
                AI Insights
              </p>
              <div className="flex flex-col gap-2">
                {dept.aiInsights.map((insight, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <div
                      className="w-[5px] h-[5px] rounded-full mt-[6px] shrink-0"
                      style={{ background: "#9EC4F2" }}
                    />
                    <p className="text-[12px] text-[#C2BDB6] leading-snug">
                      {insight}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* ── goals | technologies | activity ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div>
                <SectionLabel icon={<Target size={11} />}>
                  Department Goals
                </SectionLabel>
                <div className="flex flex-col gap-2.5">
                  {dept.goals.map((g) => (
                    <div key={g.id}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] text-[#C2BDB6] truncate pr-2">
                          {g.title}
                        </span>
                        <span className="text-[10.5px] text-[#56534D] shrink-0">
                          {g.progress}%
                        </span>
                      </div>
                      <div className="w-full h-[4px] rounded-full bg-[#2C2C2B] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${g.progress}%`,
                            background: getScoreColor(g.progress, 100),
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <SectionLabel icon={<Cpu size={11} />}>
                  Technology Stack
                </SectionLabel>
                <div className="flex flex-wrap gap-1.5">
                  {dept.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 h-[24px] rounded-[6px] inline-flex items-center text-[11px] font-medium"
                      style={{
                        background: "rgba(138,135,128,0.10)",
                        border: "1px solid rgba(138,135,128,0.22)",
                        color: "#C2BDB6",
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <SectionLabel icon={<Activity size={11} />}>
                  Activity Feed
                </SectionLabel>
                <div className="flex flex-col gap-2">
                  {dept.announcements.slice(0, 1).map((a) => (
                    <div key={a.id} className="flex items-start gap-2">
                      <Megaphone
                        size={12}
                        className="mt-[2px] shrink-0 text-[#9EC4F2]"
                      />
                      <div className="min-w-0">
                        <p className="text-[11.5px] text-[#C2BDB6] leading-snug">
                          {a.title}
                        </p>
                        <p className="text-[10px] text-[#56534D] mt-0.5">
                          {a.date}
                        </p>
                      </div>
                    </div>
                  ))}
                  {dept.recentActivity.slice(0, 2).map((act) => (
                    <div key={act.id} className="flex items-start gap-2">
                      <div className="w-[5px] h-[5px] rounded-full bg-[#56534D] mt-[6px] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[11.5px] text-[#8A8780] leading-snug">
                          {act.text}
                        </p>
                        <p className="text-[10px] text-[#56534D] mt-0.5">
                          {act.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ── hover action bar: three actions — one more than Manager, Edit is admin-exclusive ── */}
            <div
              className="
                absolute bottom-0 right-0
                translate-y-full opacity-0
                group-hover:translate-y-0 group-hover:opacity-100
                transition-all duration-200 ease-out
                flex items-center gap-2
                px-5 py-3.5
                rounded-tl-[14px]
                bg-[#2A2620]
                border-t border-l border-[#4C4938]
              "
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onManageTeams(dept);
                }}
                className="flex items-center gap-1.5 px-3 h-[32px] rounded-[8px] text-[11.5px] font-medium transition-colors duration-150"
                style={{
                  background: "rgba(158,196,242,0.12)",
                  color: "#9EC4F2",
                  border: "1px solid rgba(158,196,242,0.28)",
                }}
              >
                <UsersRound size={12} />
                Manage Teams
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onViewReports(dept);
                }}
                className="flex items-center gap-1.5 px-3 h-[32px] rounded-[8px] text-[11.5px] font-medium transition-colors duration-150"
                style={{
                  background: "rgba(111,163,131,0.12)",
                  color: "#6FA383",
                  border: "1px solid rgba(111,163,131,0.28)",
                }}
              >
                <BarChart3 size={12} />
                View Reports
                <ArrowUpRight size={11} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEditDepartment(dept);
                }}
                className="flex items-center gap-1.5 px-3 h-[32px] rounded-[8px] text-[11.5px] font-medium transition-colors duration-150"
                style={{
                  background: "rgba(206,114,83,0.12)",
                  color: "#CE7253",
                  border: "1px solid rgba(206,114,83,0.28)",
                }}
              >
                <Settings size={12} />
                Edit Department
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default DepartmentList;
