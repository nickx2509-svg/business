"use client";

import React, { useEffect, useRef, useState } from "react";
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
  CalendarPlus,
  Hash,
  Gauge,
  Eye,
  Pencil,
  MoreHorizontal,
  Building2,
  TrendingUp,
  HeartPulse,
  Timer,
  UserCog,
  Activity,
  Mail,
  Briefcase,
  MessageSquare,
  Check,
  FolderKanban,
  AlertTriangle,
  Trash2,
  PauseCircle,
  PlayCircle,
  ChevronRight,
  ChevronLeft,
  Repeat,
  Crown,
  UserRound,
  ShieldCheck,
  KeyRound,
  ArrowUpCircle,
  UserMinus,
  FolderMinus,
  FolderPlus,
  UserPlus,
  Type,
  Archive,
} from "lucide-react";

/* ═════════════════════════════════════════════════════════════════
   ADMIN PEOPLE LIST
   Spacious, Manager-style card layout, but with a clear visual fork
   between the two roles an admin actually manages:

     EMPLOYEE — blue identity accent, "Team Assignments" / "Project
     Assignments", personal task metrics.

     MANAGER  — gold identity accent, crown badge, "Teams Owned" /
     "Projects Owned", org-facing metrics (direct reports, approvals,
     team-wide completion/blocked counts).

   Flat palette throughout — no shadows, no gradients, no 3D.
   ═════════════════════════════════════════════════════════════════ */

interface ManagerRef {
  name: string;
  role: string;
}
interface TeamAssignment {
  team: string;
  role: string;
}
interface ProjectAssignment {
  project: string;
  status: string;
}
interface OwnedTeam {
  team: string;
  role: string;
}
interface OwnedProject {
  project: string;
  status: string;
}

interface BasePerson {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  employeeId: string;
  globalJobTitle: string;
  department: string;
  manager: ManagerRef;
  joinedAt: string;
  status: string;
  executionHealth: string;
  lastActive: string;
  productivity: number;
  quality: number;
  workload: number;
  totalTasks: number;
  completedTasks: number;
  activeTasks: number;
  blockedTasks: number;
  pendingReview: number;
  focusToday: string;
  focusWeek: string;
  currentTask: string | null;
  currentProject: string | null;
  recentActivity: string[];
}

export interface EmployeePerson extends BasePerson {
  role: "EMPLOYEE";
  teamAssignments: TeamAssignment[];
  projectAssignments: ProjectAssignment[];
}

export interface ManagerPerson extends BasePerson {
  role: "MANAGER";
  ownedTeams: OwnedTeam[];
  ownedProjects: OwnedProject[];
  directReports: number;
  activeProjects: number;
  pendingApprovals: number;
}

export type Person = EmployeePerson | ManagerPerson;

interface Props {
  people?: Person[];
  search?: string;
  statusFilter?: string;
  roleFilter?: string;
  departmentFilter?: string;
  sortFilter?: string;
  availableDepartments?: string[];
  availableManagers?: ManagerRef[];
  availableTeams?: string[];
  availableProjects?: string[];
  onSelectPerson?: (person: Person) => void;
  onEditPerson?: (person: Person) => void;
  onChangeJobTitle?: (person: Person, title: string) => void;
  onChangeDepartment?: (person: Person, department: string) => void;
  onChangeReportingManager?: (person: Person, manager: ManagerRef) => void;
  onChangeRole?: (person: Person, role: string) => void;
  onAddTeam?: (person: Person, team: string) => void;
  onRemoveTeam?: (person: Person, team: string) => void;
  onAddProject?: (person: Person, project: string) => void;
  onRemoveProject?: (person: Person, project: string) => void;
  onSendMessage?: (person: Person) => void;
  onToggleAccountStatus?: (person: Person, disable: boolean) => void;
  onResetPassword?: (person: Person) => void;
  onArchive?: (person: Person) => void;
  onRemoveFromCompany?: (person: Person) => void;
}

/* ── dummy data — exact shape supplied ── */
export const peopleData: Person[] = [
  {
    id: "EMP-001",
    name: "Sarah Johnson",
    email: "sarah@workforceos.com",
    avatar: "/avatars/avatar-1.png",
    role: "EMPLOYEE",
    employeeId: "EMP-001",
    globalJobTitle: "Senior Frontend Engineer",
    department: "Engineering",

    manager: { name: "Emma Wilson", role: "Engineering Manager" },

    teamAssignments: [
      { team: "Frontend Team", role: "Frontend Engineer" },
      { team: "AI Platform", role: "Authentication Lead" },
      { team: "Design System", role: "UI Reviewer" },
    ],
    projectAssignments: [
      { project: "Workforce OS", status: "Working" },
      { project: "Employee Mobile App", status: "Review" },
      { project: "AI Dashboard", status: "Planning" },
    ],

    joinedAt: "12 Jan 2025",
    status: "ACTIVE",
    executionHealth: "Healthy",
    lastActive: "2 min ago",

    productivity: 94,
    quality: 80,
    workload: 72,

    totalTasks: 148,
    completedTasks: 129,
    activeTasks: 15,
    blockedTasks: 4,
    pendingReview: 2,

    focusToday: "5h 12m",
    focusWeek: "24h 48m",

    currentTask: "Build Manager Dashboard",
    currentProject: "Workforce OS",

    recentActivity: [
      "Completed Dashboard Widget",
      "Submitted Authentication Module",
      "Reviewed API Documentation",
      "Started Sprint 18 Planning",
      "Joined AI Platform Team",
    ],
  },
  {
    id: "MGR-001",
    name: "Emma Wilson",
    email: "emma@workforceos.com",
    avatar: "/avatars/avatar-5.png",
    role: "MANAGER",
    employeeId: "MGR-001",
    globalJobTitle: "Engineering Manager",
    department: "Engineering",

    manager: { name: "Sarah Johnson", role: "Director of Engineering" },

    ownedTeams: [
      { team: "Frontend Team", role: "Engineering Manager" },
      { team: "Backend Team", role: "Engineering Manager" },
      { team: "AI Platform", role: "Engineering Manager" },
    ],
    ownedProjects: [
      { project: "Workforce OS", status: "Active" },
      { project: "Employee Mobile App", status: "Testing" },
      { project: "Authentication Service", status: "Planning" },
    ],

    joinedAt: "01 Aug 2023",
    status: "ACTIVE",
    executionHealth: "Healthy",
    lastActive: "Now",

    productivity: 91,
    quality: 95,
    workload: 83,

    directReports: 18,
    activeProjects: 3,

    totalTasks: 418,
    completedTasks: 337,
    activeTasks: 63,
    blockedTasks: 18,
    pendingApprovals: 9,
    pendingReview: 14,

    focusToday: "3h 48m",
    focusWeek: "21h 34m",

    currentTask: "Sprint Planning & Team Reviews",
    currentProject: "Workforce OS",

    recentActivity: [
      "Approved 4 task submissions",
      "Assigned Backend Team to Authentication Service",
      "Reviewed Sprint 18 Planning",
      "Approved Design Review",
      "Created Frontend Sprint Backlog",
    ],
  },
];

/* ── defaults for admin action menus ── */
const DEFAULT_DEPARTMENTS = [
  "Engineering",
  "AI Research",
  "Design",
  "Marketing",
  "Sales",
  "Finance",
  "HR",
  "Operations",
];
const DEFAULT_MANAGERS: ManagerRef[] = [
  { name: "Emma Wilson", role: "Engineering Manager" },
  { name: "Sarah Johnson", role: "Director of Engineering" },
  { name: "Alex Turner", role: "Design Manager" },
  { name: "Priya Nair", role: "Product Manager" },
];
const DEFAULT_TEAMS = [
  "Frontend Team",
  "Backend Team",
  "AI Platform",
  "Design System",
  "Product Design",
  "Growth",
];
const DEFAULT_PROJECTS = [
  "Workforce OS",
  "Employee Mobile App",
  "AI Dashboard",
  "Authentication Service",
  "Billing Revamp",
];
const ROLE_LADDER = ["EMPLOYEE", "MANAGER", "ADMIN"];

/* ── style helpers ── */
function getStatusStyle(status: string) {
  switch (status?.toUpperCase()) {
    case "ACTIVE":
      return {
        bg: "rgba(111,163,131,0.12)",
        text: "#6FA383",
        dot: "#6FA383",
        label: "Active",
      };
    case "BUSY":
      return {
        bg: "rgba(211,165,102,0.12)",
        text: "#D3A566",
        dot: "#D3A566",
        label: "Busy",
      };
    case "AWAY":
      return {
        bg: "rgba(201,123,118,0.12)",
        text: "#C97B76",
        dot: "#C97B76",
        label: "Away",
      };
    case "DISABLED":
      return {
        bg: "rgba(138,135,128,0.14)",
        text: "#7A756E",
        dot: "#7A756E",
        label: "Disabled",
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
function getHealthStyle(status: string) {
  const s = status?.toLowerCase();
  if (s === "healthy")
    return {
      bg: "rgba(111,163,131,0.12)",
      text: "#6FA383",
      dot: "#6FA383",
      bar: "#6FA383",
    };
  if (s === "watch")
    return {
      bg: "rgba(211,165,102,0.12)",
      text: "#D3A566",
      dot: "#D3A566",
      bar: "#D3A566",
    };
  if (s === "at risk")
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
function getProjectStatusStyle(status: string) {
  switch (status?.toLowerCase()) {
    case "working":
    case "active":
      return {
        bg: "rgba(211,165,102,0.10)",
        border: "rgba(211,165,102,0.22)",
        text: "#D3A566",
      };
    case "review":
    case "testing":
      return {
        bg: "rgba(158,196,242,0.10)",
        border: "rgba(158,196,242,0.25)",
        text: "#9EC4F2",
      };
    case "planning":
      return {
        bg: "rgba(138,135,128,0.10)",
        border: "rgba(138,135,128,0.22)",
        text: "#C2BDB6",
      };
    case "blocked":
      return {
        bg: "rgba(201,123,118,0.10)",
        border: "rgba(201,123,118,0.25)",
        text: "#C97B76",
      };
    default:
      return {
        bg: "rgba(111,163,131,0.10)",
        border: "rgba(111,163,131,0.22)",
        text: "#6FA383",
      };
  }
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
function getShortId(id: string) {
  if (id.includes("-")) return id.split("-").slice(-1)[0];
  return id.slice(-6).toUpperCase();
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
  for (let i = 0; i < (name || "").length; i++) n += name.charCodeAt(i);
  return AVATAR_COLORS[n % AVATAR_COLORS.length];
}
function progressColor(v: number) {
  if (v >= 80) return "#6FA383";
  if (v >= 50) return "#9EC4F2";
  if (v >= 30) return "#D3A566";
  return "#C97B76";
}

/* ═════════════════════════════════════════════════════════════════
   SHARED BUILDING BLOCKS
   ═════════════════════════════════════════════════════════════════ */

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
        <p className="text-[18px] font-bold leading-none text-[#EDEBE6] tracking-[-0.01em]">
          {value}
        </p>
        <p className="text-[9.5px] text-[#56534D] mt-1 uppercase tracking-[0.06em] font-semibold whitespace-nowrap">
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
      <p className="text-[9.5px] uppercase tracking-[0.07em] text-[#56534D] font-semibold mb-1 flex items-center gap-1.5">
        {icon}
        {label}
      </p>
      <span
        className="inline-flex items-center px-2.5 h-[23px] rounded-[7px] text-[11.5px] font-medium max-w-full truncate"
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

function PerformanceBar({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10.5px] text-[#8A8780]">{label}</span>
        <span className="text-[10.5px] font-semibold" style={{ color }}>
          {value}%
        </span>
      </div>
      <div className="h-[4px] rounded-full bg-[#1C1A19] overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{ width: `${value}%`, background: color }}
        />
      </div>
    </div>
  );
}

function ActivityTimeline({ items }: { items: string[] }) {
  const visible = items.slice(0, 4);
  return (
    <div
      className="flex flex-col gap-2.5 border-l ml-[3px] pl-3.5"
      style={{ borderColor: "#2C2C2B" }}
    >
      {visible.map((act, i) => (
        <div key={i} className="relative">
          <span
            className="absolute -left-[18px] top-[3px] w-[7px] h-[7px] rounded-full"
            style={{ background: "#9EC4F2", boxShadow: "0 0 0 3px #201E1D" }}
          />
          <p className="text-[11.5px] text-[#B9B4AC] leading-snug">{act}</p>
        </div>
      ))}
      {items.length > 4 && (
        <p className="text-[10.5px] text-[#56534D]">+{items.length - 4} more</p>
      )}
    </div>
  );
}

function ActionBtn({
  icon,
  label,
  visible,
  danger,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  visible: boolean;
  danger?: boolean;
  active?: boolean;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const [hov, setHov] = useState(false);
  const on = hov || active;
  return (
    <button
      title={label}
      aria-label={label}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(e);
      }}
      className="w-[30px] h-[30px] rounded-[8px] flex items-center justify-center transition-colors duration-150"
      style={{
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? "auto" : "none",
        background: on
          ? danger
            ? "rgba(201,123,118,0.12)"
            : "rgba(158,196,242,0.10)"
          : "#201E1D",
        border: `1px solid ${on ? (danger ? "rgba(201,123,118,0.30)" : "rgba(158,196,242,0.25)") : "#2C2C2B"}`,
        color: on ? (danger ? "#C97B76" : "#9EC4F2") : "#56534D",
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
      <span className="text-[11px] text-[#56534D]">{label}</span>
      <span className="text-[11px] text-[#8A8780] font-medium">{value}</span>
    </div>
  );
}
function MetaDot() {
  return (
    <span className="w-[3px] h-[3px] rounded-full bg-[#2C2C2B] flex-shrink-0" />
  );
}

/* ═════════════════════════════════════════════════════════════════
   ADMIN ACTIONS MENU — flat flyout, 9 primary actions grouped into
   Profile / Assignment / Account / Communication / Danger Zone.

   FIX: rows now carry their own hover state (not just the ones that
   own a flyout), and danger-zone rows use the same MenuRow component
   so they get identical hover feedback.
   ═════════════════════════════════════════════════════════════════ */

function MenuRow({
  icon,
  label,
  onEnter,
  active,
  danger,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onEnter?: () => void;
  active?: boolean;
  danger?: boolean;
  onClick?: () => void;
}) {
  const [hov, setHov] = useState(false);
  const on = active || hov;
  return (
    <button
      className="w-full flex items-center justify-between gap-2 px-2.5 h-[34px] rounded-[7px] text-[12.5px] font-medium transition-colors duration-100 text-left"
      style={{
        color: danger ? "#C97B76" : on ? "#EDEBE6" : "#C2BDB6",
        background: on
          ? danger
            ? "rgba(201,123,118,0.08)"
            : "rgba(158,196,242,0.08)"
          : "transparent",
      }}
      onMouseEnter={() => {
        setHov(true);
        onEnter?.();
      }}
      onMouseLeave={() => setHov(false)}
      onClick={onClick}
    >
      <span className="flex items-center gap-2 truncate">
        <span style={{ color: danger ? "#C97B76" : "#9EC4F2" }}>{icon}</span>
        {label}
      </span>
      <ChevronRight size={12} className="text-[#56534D] shrink-0" />
    </button>
  );
}

function ActionsMenu({
  person,
  availableDepartments,
  availableManagers,
  availableTeams,
  availableProjects,
  onChangeJobTitle,
  onChangeDepartment,
  onChangeReportingManager,
  onChangeRole,
  onAddTeam,
  onRemoveTeam,
  onAddProject,
  onRemoveProject,
  onSendMessage,
  onToggleAccountStatus,
  onResetPassword,
  onArchive,
  onRemoveFromCompany,
  onOpenChange,
}: {
  person: Person;
  availableDepartments: string[];
  availableManagers: ManagerRef[];
  availableTeams: string[];
  availableProjects: string[];
  onOpenChange?: (open: boolean) => void;
} & Pick<
  Props,
  | "onChangeJobTitle"
  | "onChangeDepartment"
  | "onChangeReportingManager"
  | "onChangeRole"
  | "onAddTeam"
  | "onRemoveTeam"
  | "onAddProject"
  | "onRemoveProject"
  | "onSendMessage"
  | "onToggleAccountStatus"
  | "onResetPassword"
  | "onArchive"
  | "onRemoveFromCompany"
>) {
  const [open, setOpenRaw] = useState(false);
  const [flyout, setFlyout] = useState<string | null>(null);
  const [titleDraft, setTitleDraft] = useState(person.globalJobTitle);
  const ref = useRef<HTMLDivElement>(null);
  const isManager = person.role === "MANAGER";
  const isDisabled = person.status?.toUpperCase() === "DISABLED";

  // wrap setOpen so the parent card always knows whether this menu is
  // open — that's what lets the card raise its own z-index above the
  // cards below it while the menu is showing.
  const setOpen = (val: boolean | ((prev: boolean) => boolean)) => {
    setOpenRaw((prev) => {
      const next =
        typeof val === "function"
          ? (val as (p: boolean) => boolean)(prev)
          : val;
      onOpenChange?.(next);
      return next;
    });
  };

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setFlyout(null);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentTeams = isManager
    ? (person as ManagerPerson).ownedTeams.map((t) => t.team)
    : (person as EmployeePerson).teamAssignments.map((t) => t.team);
  const currentProjects = isManager
    ? (person as ManagerPerson).ownedProjects.map((p) => p.project)
    : (person as EmployeePerson).projectAssignments.map((p) => p.project);

  const flyoutBox =
    "absolute right-full top-0 mr-1.5 rounded-[10px] p-1.5 z-[110]";
  const flyoutStyle = { background: "#242220", border: "1px solid #3A3A39" };

  const header = (label: string) => (
    <p className="px-2.5 pt-1.5 pb-1 text-[9.5px] uppercase tracking-[0.08em] text-[#56534D] font-semibold">
      {label}
    </p>
  );

  return (
    <div className="relative" ref={ref}>
      <button
        title="More actions"
        aria-label="More actions"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
          setFlyout(null);
        }}
        className="w-[30px] h-[30px] rounded-[8px] flex items-center justify-center transition-colors duration-150"
        style={{
          background: open ? "rgba(158,196,242,0.10)" : "#201E1D",
          border: `1px solid ${open ? "rgba(158,196,242,0.25)" : "#2C2C2B"}`,
          color: open ? "#9EC4F2" : "#56534D",
        }}
      >
        <MoreHorizontal size={14} />
      </button>

      {open && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-0 bottom-[38px] w-[248px] rounded-[11px] p-1.5 z-[100] max-h-[70vh] overflow-y-auto"
          style={{
            background: "#242220",
            border: "1px solid #3A3A39",
            boxShadow: "0 12px 32px rgba(0,0,0,0.45)",
          }}
        >
          {header("Profile")}

          {/* 1. Change Global Job Title */}
          <div className="relative" onMouseEnter={() => setFlyout("title")}>
            <MenuRow
              icon={<Type size={13} />}
              label="Change Global Job Title"
              active={flyout === "title"}
            />
            {flyout === "title" && (
              <div className={`${flyoutBox} w-[240px]`} style={flyoutStyle}>
                <p className="px-2 pt-1 pb-1.5 text-[10.5px] text-[#56534D]">
                  Current:{" "}
                  <span className="text-[#C2BDB6]">
                    {person.globalJobTitle}
                  </span>
                </p>
                <input
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  className="w-full px-2.5 h-[32px] rounded-[7px] text-[12px] mb-1.5 outline-none"
                  style={{
                    background: "#1C1A19",
                    border: "1px solid #3A3A39",
                    color: "#EDEBE6",
                  }}
                  placeholder="e.g. Senior Software Engineer"
                />
                <button
                  className="w-full h-[30px] rounded-[7px] text-[12px] font-semibold"
                  style={{
                    background: "rgba(158,196,242,0.14)",
                    color: "#9EC4F2",
                    border: "1px solid rgba(158,196,242,0.30)",
                  }}
                  onClick={() => {
                    onChangeJobTitle?.(person, titleDraft);
                    setOpen(false);
                  }}
                >
                  Save Title
                </button>
              </div>
            )}
          </div>

          {/* 2. Change Department */}
          <div
            className="relative"
            onMouseEnter={() => setFlyout("department")}
          >
            <MenuRow
              icon={<Building2 size={13} />}
              label="Change Department"
              active={flyout === "department"}
            />
            {flyout === "department" && (
              <div
                className={`${flyoutBox} w-[196px] max-h-[240px] overflow-y-auto`}
                style={flyoutStyle}
              >
                {availableDepartments.map((dept) => {
                  const activeDept = dept === person.department;
                  return (
                    <button
                      key={dept}
                      className="w-full flex items-center justify-between gap-2 px-2.5 h-[32px] rounded-[7px] text-[12.5px] font-medium text-left"
                      style={{
                        color: activeDept ? "#9EC4F2" : "#C2BDB6",
                        background: activeDept
                          ? "rgba(158,196,242,0.08)"
                          : "transparent",
                      }}
                      onClick={() => {
                        onChangeDepartment?.(person, dept);
                        setOpen(false);
                      }}
                    >
                      <span className="truncate">{dept}</span>
                      {activeDept && (
                        <span className="w-[5px] h-[5px] rounded-full bg-[#9EC4F2] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 3. Change Reporting Manager */}
          <div className="relative" onMouseEnter={() => setFlyout("manager")}>
            <MenuRow
              icon={<Repeat size={13} />}
              label="Change Reporting Manager"
              active={flyout === "manager"}
            />
            {flyout === "manager" && (
              <div
                className={`${flyoutBox} w-[210px] max-h-[240px] overflow-y-auto`}
                style={flyoutStyle}
              >
                {availableManagers.map((mgr) => {
                  const activeMgr = mgr.name === person.manager.name;
                  return (
                    <button
                      key={mgr.name}
                      className="w-full flex items-center justify-between gap-2 px-2.5 h-[38px] rounded-[7px] text-left"
                      style={{
                        background: activeMgr
                          ? "rgba(158,196,242,0.08)"
                          : "transparent",
                      }}
                      onClick={() => {
                        onChangeReportingManager?.(person, mgr);
                        setOpen(false);
                      }}
                    >
                      <span className="min-w-0">
                        <p
                          className="text-[12px] font-medium truncate"
                          style={{ color: activeMgr ? "#9EC4F2" : "#C2BDB6" }}
                        >
                          {mgr.name}
                        </p>
                        <p className="text-[10px] text-[#56534D] truncate">
                          {mgr.role}
                        </p>
                      </span>
                      {activeMgr && (
                        <span className="w-[5px] h-[5px] rounded-full bg-[#9EC4F2] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 4. Promote / Change Company Role */}
          <div className="relative" onMouseEnter={() => setFlyout("role")}>
            <MenuRow
              icon={<ArrowUpCircle size={13} />}
              label="Promote / Change Role"
              active={flyout === "role"}
            />
            {flyout === "role" && (
              <div className={`${flyoutBox} w-[200px]`} style={flyoutStyle}>
                <p className="px-2 pt-1 pb-1.5 text-[10.5px] text-[#56534D]">
                  Current: <span className="text-[#E0B872]">{person.role}</span>
                </p>
                {ROLE_LADDER.map((r) => {
                  const activeRole = r === person.role;
                  return (
                    <button
                      key={r}
                      className="w-full flex items-center justify-between gap-2 px-2.5 h-[32px] rounded-[7px] text-[12.5px] font-medium text-left"
                      style={{
                        color: activeRole ? "#E0B872" : "#C2BDB6",
                        background: activeRole
                          ? "rgba(224,184,114,0.10)"
                          : "transparent",
                      }}
                      onClick={() => {
                        if (!activeRole) onChangeRole?.(person, r);
                        setOpen(false);
                      }}
                    >
                      <span className="flex items-center gap-2">
                        {r === "MANAGER" && <Crown size={12} />}
                        {r === "EMPLOYEE" && <UserRound size={12} />}
                        {r === "ADMIN" && <ShieldCheck size={12} />}
                        {r.charAt(0) + r.slice(1).toLowerCase()}
                      </span>
                      {activeRole && (
                        <span className="w-[5px] h-[5px] rounded-full bg-[#E0B872] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="h-[1px] bg-[#3A3A39] my-1" />
          {header("Assignment")}

          {/* 5. Add to Team */}
          <div className="relative" onMouseEnter={() => setFlyout("addTeam")}>
            <MenuRow
              icon={<UserPlus size={13} />}
              label="Add to Team"
              active={flyout === "addTeam"}
            />
            {flyout === "addTeam" && (
              <div
                className={`${flyoutBox} w-[200px] max-h-[240px] overflow-y-auto`}
                style={flyoutStyle}
              >
                {availableTeams
                  .filter((t) => !currentTeams.includes(t))
                  .map((team) => (
                    <button
                      key={team}
                      className="w-full flex items-center gap-2 px-2.5 h-[32px] rounded-[7px] text-[12.5px] font-medium text-left text-[#C2BDB6]"
                      onClick={() => {
                        onAddTeam?.(person, team);
                        setOpen(false);
                      }}
                    >
                      <FolderPlus size={12} className="text-[#9EC4F2]" />
                      <span className="truncate">{team}</span>
                    </button>
                  ))}
                {availableTeams.filter((t) => !currentTeams.includes(t))
                  .length === 0 && (
                  <p className="px-2.5 h-[32px] flex items-center text-[11.5px] text-[#56534D]">
                    Already in all teams
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 6. Remove from Team */}
          <div
            className="relative"
            onMouseEnter={() => setFlyout("removeTeam")}
          >
            <MenuRow
              icon={<UserMinus size={13} />}
              label="Remove from Team"
              active={flyout === "removeTeam"}
            />
            {flyout === "removeTeam" && (
              <div
                className={`${flyoutBox} w-[200px] max-h-[240px] overflow-y-auto`}
                style={flyoutStyle}
              >
                {currentTeams.map((team) => (
                  <button
                    key={team}
                    className="w-full flex items-center gap-2 px-2.5 h-[32px] rounded-[7px] text-[12.5px] font-medium text-left text-[#C97B76]"
                    onClick={() => {
                      onRemoveTeam?.(person, team);
                      setOpen(false);
                    }}
                  >
                    <FolderMinus size={12} />
                    <span className="truncate">{team}</span>
                  </button>
                ))}
                {currentTeams.length === 0 && (
                  <p className="px-2.5 h-[32px] flex items-center text-[11.5px] text-[#56534D]">
                    No teams assigned
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 7. Add to Project */}
          <div
            className="relative"
            onMouseEnter={() => setFlyout("addProject")}
          >
            <MenuRow
              icon={<FolderPlus size={13} />}
              label="Add to Project"
              active={flyout === "addProject"}
            />
            {flyout === "addProject" && (
              <div
                className={`${flyoutBox} w-[200px] max-h-[240px] overflow-y-auto`}
                style={flyoutStyle}
              >
                {availableProjects
                  .filter((p) => !currentProjects.includes(p))
                  .map((project) => (
                    <button
                      key={project}
                      className="w-full flex items-center gap-2 px-2.5 h-[32px] rounded-[7px] text-[12.5px] font-medium text-left text-[#C2BDB6]"
                      onClick={() => {
                        onAddProject?.(person, project);
                        setOpen(false);
                      }}
                    >
                      <FolderPlus size={12} className="text-[#9EC4F2]" />
                      <span className="truncate">{project}</span>
                    </button>
                  ))}
                {availableProjects.filter((p) => !currentProjects.includes(p))
                  .length === 0 && (
                  <p className="px-2.5 h-[32px] flex items-center text-[11.5px] text-[#56534D]">
                    Already in all projects
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 8. Remove from Project */}
          <div
            className="relative"
            onMouseEnter={() => setFlyout("removeProject")}
          >
            <MenuRow
              icon={<FolderMinus size={13} />}
              label="Remove from Project"
              active={flyout === "removeProject"}
            />
            {flyout === "removeProject" && (
              <div
                className={`${flyoutBox} w-[200px] max-h-[240px] overflow-y-auto`}
                style={flyoutStyle}
              >
                {currentProjects.map((project) => (
                  <button
                    key={project}
                    className="w-full flex items-center gap-2 px-2.5 h-[32px] rounded-[7px] text-[12.5px] font-medium text-left text-[#C97B76]"
                    onClick={() => {
                      onRemoveProject?.(person, project);
                      setOpen(false);
                    }}
                  >
                    <FolderMinus size={12} />
                    <span className="truncate">{project}</span>
                  </button>
                ))}
                {currentProjects.length === 0 && (
                  <p className="px-2.5 h-[32px] flex items-center text-[11.5px] text-[#56534D]">
                    No projects assigned
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="h-[1px] bg-[#3A3A39] my-1" />
          {header("Account")}

          {/* Disable / Enable Account */}
          <MenuRow
            icon={
              isDisabled ? <PlayCircle size={13} /> : <PauseCircle size={13} />
            }
            label={isDisabled ? "Enable Account" : "Disable Account"}
            onClick={() => {
              onToggleAccountStatus?.(person, !isDisabled);
              setOpen(false);
            }}
          />

          {/* Reset Password */}
          <MenuRow
            icon={<KeyRound size={13} />}
            label="Reset Password"
            onClick={() => {
              onResetPassword?.(person);
              setOpen(false);
            }}
          />

          <div className="h-[1px] bg-[#3A3A39] my-1" />
          {header("Communication")}

          {/* 9. Send Message */}
          <MenuRow
            icon={<MessageSquare size={13} />}
            label="Send Message"
            onClick={() => {
              onSendMessage?.(person);
              setOpen(false);
            }}
          />

          <div className="h-[1px] bg-[#3A3A39] my-1" />
          <p className="px-2.5 pt-1.5 pb-1 text-[9.5px] uppercase tracking-[0.08em] text-[#C97B76] font-semibold">
            Danger Zone
          </p>

          <MenuRow
            icon={<Archive size={13} />}
            label="Archive Employee"
            danger
            onClick={() => {
              onArchive?.(person);
              setOpen(false);
            }}
          />
          <MenuRow
            icon={<Trash2 size={13} />}
            label="Remove from Company"
            danger
            onClick={() => {
              onRemoveFromCompany?.(person);
              setOpen(false);
            }}
          />
        </div>
      )}
    </div>
  );
}

/* ═════════════════════════════════════════════════════════════════
   PERSON CARD — spacious Manager-style layout, role-aware content.

   FIX: dropped `overflow-hidden` from the card shell (that was the
   thing clipping the actions menu so it rendered underneath the
   card instead of floating above it). The top accent strip now
   rounds its own corners instead of relying on the parent's clip,
   so the rounded-card look is unchanged. The card also gets a
   z-index bump while its menu is open so it always paints above
   neighboring cards in the list.
   ═════════════════════════════════════════════════════════════════ */
function PersonCard({
  person,
  availableDepartments,
  availableManagers,
  availableTeams,
  availableProjects,
  onSelectPerson,
  onEditPerson,
  onChangeJobTitle,
  onChangeDepartment,
  onChangeReportingManager,
  onChangeRole,
  onAddTeam,
  onRemoveTeam,
  onAddProject,
  onRemoveProject,
  onSendMessage,
  onToggleAccountStatus,
  onResetPassword,
  onArchive,
  onRemoveFromCompany,
}: {
  person: Person;
  availableDepartments: string[];
  availableManagers: ManagerRef[];
  availableTeams: string[];
  availableProjects: string[];
} & Pick<
  Props,
  | "onSelectPerson"
  | "onEditPerson"
  | "onChangeJobTitle"
  | "onChangeDepartment"
  | "onChangeReportingManager"
  | "onChangeRole"
  | "onAddTeam"
  | "onRemoveTeam"
  | "onAddProject"
  | "onRemoveProject"
  | "onSendMessage"
  | "onToggleAccountStatus"
  | "onResetPassword"
  | "onArchive"
  | "onRemoveFromCompany"
>) {
  const [hovered, setHovered] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const isManager = person.role === "MANAGER";
  const manager = person as ManagerPerson;
  const employee = person as EmployeePerson;

  const sc = getStatusStyle(person.status);
  const hc = getHealthStyle(person.executionHealth);
  const ac = avatarColor(person.name);
  const identityColor = isManager ? "#E0B872" : "#9EC4F2";

  const completionRate =
    person.totalTasks > 0
      ? Math.round((person.completedTasks / person.totalTasks) * 100)
      : 0;
  const prgC = progressColor(completionRate);

  return (
    <div
      onClick={() => onSelectPerson?.(person)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative rounded-[16px] cursor-pointer transition-colors duration-150"
      style={{
        background: hovered ? "#201E1D" : "#1C1A19",
        border: `1px solid ${hovered ? `${identityColor}55` : "#323230"}`,
        zIndex: menuOpen ? 20 : 1,
      }}
    >
      {/* top accent bar — role identity color, the fastest visual tell.
          Rounds its own top corners now instead of depending on the
          card's overflow-hidden. */}
      <div
        className="h-[3px] w-full rounded-t-[16px]"
        style={{ background: identityColor, opacity: 0.8 }}
      />

      <div className="px-7 pt-5 pb-6">
        <div className="flex items-start gap-7 flex-wrap lg:flex-nowrap">
          {/* ══ LEFT ══ */}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="flex items-start gap-3.5 min-w-0">
                <div
                  className="w-[46px] h-[46px] rounded-full flex items-center justify-center shrink-0 border-2 relative"
                  style={{ background: `${ac}1F`, borderColor: `${ac}45` }}
                >
                  <span
                    className="text-[14.5px] font-bold"
                    style={{ color: ac }}
                  >
                    {getInitials(person.name)}
                  </span>
                  {isManager && (
                    <span
                      className="absolute -bottom-1 -right-1 w-[18px] h-[18px] rounded-full flex items-center justify-center border-2"
                      style={{
                        background: "#242018",
                        borderColor: "#1C1A19",
                        color: "#E0B872",
                      }}
                    >
                      <Crown size={10} />
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h2 className="text-[17px] font-semibold text-[#EDEBE6] tracking-[-0.01em] truncate">
                      {person.name}
                    </h2>
                    <span
                      className="px-2.5 h-[21px] rounded-[6px] inline-flex items-center gap-1.5 text-[10px] font-semibold shrink-0"
                      style={{
                        background: isManager
                          ? "rgba(224,184,114,0.14)"
                          : "rgba(158,196,242,0.14)",
                        color: identityColor,
                      }}
                    >
                      {isManager ? (
                        <Crown size={10} />
                      ) : (
                        <UserRound size={10} />
                      )}
                      {isManager ? "Manager" : "Employee"}
                    </span>
                    <span
                      className="px-2.5 h-[21px] rounded-[6px] inline-flex items-center gap-1.5 text-[10px] font-medium shrink-0"
                      style={{ background: sc.bg, color: sc.text }}
                    >
                      <span
                        className="w-[5px] h-[5px] rounded-full"
                        style={{ background: sc.dot }}
                      />
                      {sc.label}
                    </span>
                    <span
                      className="px-2.5 h-[21px] rounded-[6px] inline-flex items-center gap-1.5 text-[10px] font-medium shrink-0"
                      style={{ background: hc.bg, color: hc.text }}
                    >
                      <span
                        className="w-[5px] h-[5px] rounded-full"
                        style={{ background: hc.dot }}
                      />
                      {person.executionHealth}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#6B6560] truncate">
                    {person.globalJobTitle}
                  </p>
                  <p className="text-[11.5px] text-[#56534D] flex items-center gap-1.5 mt-1 truncate">
                    <Mail size={10} className="shrink-0" />
                    {person.email}
                  </p>
                </div>
              </div>

              <span
                className="px-2.5 h-[23px] rounded-full inline-flex items-center gap-1.5 text-[10.5px] font-medium whitespace-nowrap shrink-0"
                style={{
                  background: "rgba(158,196,242,0.10)",
                  color: "#9EC4F2",
                }}
              >
                <Building2 size={11} />
                {person.department}
              </span>
            </div>

            {/* current focus */}
            <div className="mt-3.5 flex items-center gap-2 flex-wrap">
              <span
                className="inline-flex items-center gap-1.5 px-2.5 h-[25px] rounded-[7px] text-[11.5px] font-medium shrink-0"
                style={{
                  background: isManager
                    ? "rgba(224,184,114,0.10)"
                    : "rgba(206,114,83,0.10)",
                  border: `1px solid ${isManager ? "rgba(224,184,114,0.24)" : "rgba(206,114,83,0.22)"}`,
                  color: isManager ? "#E0B872" : "#CE7253",
                }}
              >
                <Briefcase size={11} />
                {isManager ? "Current Priority" : "Current Focus"}
              </span>
              <span className="text-[13px] text-[#C2BDB6] font-medium truncate">
                {person.currentTask ?? "No active task"}
              </span>
            </div>

            {/* metrics — role-specific set */}
            <div className="flex items-stretch gap-2.5 mt-4 flex-wrap">
              {isManager ? (
                <>
                  <MetricChip
                    icon={<Users size={14} />}
                    value={manager.directReports}
                    label="Direct Reports"
                    color="#E0B872"
                  />
                  <MetricChip
                    icon={<ClipboardCheck size={14} />}
                    value={manager.pendingApprovals}
                    label="Approvals"
                    color="#CE7253"
                  />
                  <MetricChip
                    icon={<FolderKanban size={14} />}
                    value={manager.activeProjects}
                    label="Active Projects"
                    color="#B3A4DE"
                  />
                  <MetricChip
                    icon={<CheckCircle2 size={14} />}
                    value={person.completedTasks}
                    label="Team Completed"
                    color="#6FA383"
                  />
                  <MetricChip
                    icon={<Ban size={14} />}
                    value={person.blockedTasks}
                    label="Team Blocked"
                    color="#C97B76"
                  />
                  <MetricChip
                    icon={<FileSearch size={14} />}
                    value={person.pendingReview}
                    label="Pending Review"
                    color="#8A8780"
                  />
                </>
              ) : (
                <>
                  <MetricChip
                    icon={<ListChecks size={14} />}
                    value={person.totalTasks}
                    label="Total"
                    color="#9EC4F2"
                  />
                  <MetricChip
                    icon={<CheckCircle2 size={14} />}
                    value={person.completedTasks}
                    label="Completed"
                    color="#6FA383"
                  />
                  <MetricChip
                    icon={<Hourglass size={14} />}
                    value={person.activeTasks}
                    label="Active"
                    color="#D3A566"
                  />
                  <MetricChip
                    icon={<Ban size={14} />}
                    value={person.blockedTasks}
                    label="Blocked"
                    color="#C97B76"
                  />
                  <MetricChip
                    icon={<FileSearch size={14} />}
                    value={person.pendingReview}
                    label="Pending Review"
                    color="#8A8780"
                  />
                </>
              )}
            </div>

            <div className="h-[1px] bg-[#2C2C2B] my-4" />

            {/* teams — owned vs assigned */}
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.07em] text-[#56534D] font-semibold mb-1.5 flex items-center gap-1.5">
                <Users2 size={12} />
                {isManager ? "Teams Owned" : "Team Assignments"}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {isManager
                  ? manager.ownedTeams.map((t, i) => (
                      <span
                        key={i}
                        className="px-2.5 h-[23px] rounded-[7px] inline-flex items-center gap-1.5 text-[12px] font-medium"
                        style={{
                          background: "rgba(224,184,114,0.10)",
                          border: "1px solid rgba(224,184,114,0.24)",
                          color: "#E0B872",
                        }}
                      >
                        <Users2 size={10} />
                        {t.team}
                      </span>
                    ))
                  : employee.teamAssignments.map((t, i) => (
                      <span
                        key={i}
                        className="px-2.5 h-[23px] rounded-[7px] inline-flex items-center gap-1.5 text-[12px] font-medium"
                        style={{
                          background: "rgba(138,135,128,0.10)",
                          border: "1px solid rgba(138,135,128,0.22)",
                          color: "#C2BDB6",
                        }}
                      >
                        <Users2 size={10} className="text-[#56534D]" />
                        {t.team}
                        <span className="text-[#56534D] font-normal">
                          · {t.role}
                        </span>
                      </span>
                    ))}
              </div>
            </div>

            <div className="h-[1px] bg-[#2C2C2B] my-4" />

            {/* projects — owned vs assigned */}
            <div className="min-w-0 mb-4">
              <p className="text-[10px] uppercase tracking-[0.07em] text-[#56534D] font-semibold mb-1.5 flex items-center gap-1.5">
                <FolderKanban size={12} />
                {isManager ? "Projects Owned" : "Project Assignments"}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(isManager
                  ? manager.ownedProjects
                  : employee.projectAssignments
                ).map((p, i) => {
                  const st = getProjectStatusStyle(p.status);
                  return (
                    <span
                      key={i}
                      className="px-2.5 h-[23px] rounded-[7px] inline-flex items-center gap-1.5 text-[12px] font-medium"
                      style={{
                        background: st.bg,
                        border: `1px solid ${st.border}`,
                        color: st.text,
                      }}
                    >
                      <Briefcase size={10} />
                      {p.project}
                      <span className="opacity-70 font-normal">
                        · {p.status}
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>

            {/* info cells */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-5 gap-y-3.5">
              <InfoCell
                icon={<Hash size={11} />}
                label="Employee ID"
                value={getShortId(person.id)}
                tone={{
                  bg: "rgba(206,114,83,0.10)",
                  border: "rgba(206,114,83,0.25)",
                  text: "#CE7253",
                }}
              />
              <InfoCell
                icon={<Timer size={11} />}
                label="Focus Today"
                value={person.focusToday}
                tone={{
                  bg: "rgba(158,196,242,0.10)",
                  border: "rgba(158,196,242,0.25)",
                  text: "#9EC4F2",
                }}
              />
              <InfoCell
                icon={<Clock size={11} />}
                label="Last Active"
                value={person.lastActive}
                tone={{
                  bg: "rgba(211,165,102,0.10)",
                  border: "rgba(211,165,102,0.25)",
                  text: "#D3A566",
                }}
              />
              <InfoCell
                icon={<CalendarPlus size={11} />}
                label="Joined"
                value={person.joinedAt}
                tone={{
                  bg: "rgba(111,163,131,0.10)",
                  border: "rgba(111,163,131,0.22)",
                  text: "#6FA383",
                }}
              />
            </div>
          </div>

          {/* ══ RIGHT — control panel ══ */}
          <div
            className="w-full lg:w-[300px] shrink-0 rounded-[14px] px-5 py-4 flex flex-col gap-3.5"
            style={{
              background: "#201E1D",
              border: `1px solid ${isManager ? "rgba(224,184,114,0.16)" : "#2C2C2B"}`,
            }}
          >
            <div>
              <p className="text-[9.5px] uppercase tracking-[0.07em] text-[#56534D] font-semibold mb-1.5 flex items-center gap-1.5">
                <UserCog size={11} />
                Reports To
              </p>
              <div className="flex items-center gap-2.5">
                <div
                  className="w-[34px] h-[34px] rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0"
                  style={{
                    background: `${avatarColor(person.manager.name)}1F`,
                    border: `1px solid ${avatarColor(person.manager.name)}45`,
                    color: avatarColor(person.manager.name),
                  }}
                >
                  {getInitials(person.manager.name)}
                </div>
                <div className="min-w-0">
                  <p className="text-[12.5px] font-medium text-[#EDEBE6] truncate">
                    {person.manager.name}
                  </p>
                  <p className="text-[10.5px] text-[#56534D] truncate">
                    {person.manager.role}
                  </p>
                </div>
              </div>
            </div>

            <div className="h-[1px] bg-[#2C2C2B]" />

            <div className="flex flex-col gap-2">
              <p className="text-[9.5px] uppercase tracking-[0.07em] text-[#56534D] font-semibold flex items-center gap-1.5">
                <TrendingUp size={11} />
                Performance
              </p>
              <PerformanceBar
                label="Productivity"
                value={person.productivity}
                color="#9EC4F2"
              />
              <PerformanceBar
                label="Quality"
                value={person.quality}
                color="#6FA383"
              />
              <PerformanceBar
                label="Workload"
                value={person.workload}
                color={
                  person.workload >= 85
                    ? "#C97B76"
                    : person.workload >= 65
                      ? "#D3A566"
                      : "#6FA383"
                }
              />
            </div>

            <div className="h-[1px] bg-[#2C2C2B]" />

            <div className="grid grid-cols-2 gap-2.5">
              <div
                className="rounded-[9px] px-2.5 py-2.5"
                style={{ background: "#1C1A19", border: "1px solid #2C2C2B" }}
              >
                <span
                  className="flex items-center gap-1.5"
                  style={{ color: prgC }}
                >
                  <Gauge size={12} />
                  <span className="text-[14px] font-bold text-[#EDEBE6] tabular-nums">
                    {completionRate}%
                  </span>
                </span>
                <p className="text-[9px] text-[#56534D] uppercase tracking-[0.05em] font-semibold mt-1">
                  Completion
                </p>
              </div>
              <div
                className="rounded-[9px] px-2.5 py-2.5"
                style={{ background: "#1C1A19", border: "1px solid #2C2C2B" }}
              >
                <span className="flex items-center gap-1.5 text-[#9EC4F2]">
                  <Clock size={12} />
                  <span className="text-[14px] font-bold text-[#EDEBE6] tabular-nums">
                    {person.focusWeek}
                  </span>
                </span>
                <p className="text-[9px] text-[#56534D] uppercase tracking-[0.05em] font-semibold mt-1">
                  Focus this week
                </p>
              </div>
            </div>

            <div className="h-[1px] bg-[#2C2C2B]" />

            <div>
              <p className="text-[9.5px] uppercase tracking-[0.07em] text-[#9EC4F2] font-semibold mb-2 flex items-center gap-1.5">
                <Activity size={11} />
                Recent Activity
              </p>
              <ActivityTimeline items={person.recentActivity} />
            </div>
          </div>
        </div>

        {/* ══ FOOTER ══ */}
        <div className="h-[1px] bg-[#2C2C2B] my-4" />
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2.5 flex-wrap">
            <MetaChip
              icon={<Clock size={10} />}
              label="Active"
              value={person.lastActive}
            />
            <MetaDot />
            <MetaChip
              icon={<Hash size={10} />}
              label="ID"
              value={getShortId(person.id)}
            />
            <MetaDot />
            <MetaChip
              icon={<UserCog size={10} />}
              label="Reports To"
              value={person.manager.name}
            />
            <MetaDot />
            <MetaChip
              icon={<CalendarPlus size={10} />}
              label="Joined"
              value={person.joinedAt}
            />
          </div>

          <div
            className="flex items-center gap-1 flex-shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <ActionBtn
              icon={<Eye size={13} />}
              label="View profile"
              visible={hovered}
              onClick={() => onSelectPerson?.(person)}
            />
            <ActionBtn
              icon={<Pencil size={13} />}
              label="Edit profile"
              visible={hovered}
              onClick={() => onEditPerson?.(person)}
            />
            <div
              style={{
                opacity: hovered || menuOpen ? 1 : 0,
                pointerEvents: hovered || menuOpen ? "auto" : "none",
                transition: "opacity 150ms",
              }}
            >
              <ActionsMenu
                person={person}
                availableDepartments={availableDepartments}
                availableManagers={availableManagers}
                availableTeams={availableTeams}
                availableProjects={availableProjects}
                onChangeJobTitle={onChangeJobTitle}
                onChangeDepartment={onChangeDepartment}
                onChangeReportingManager={onChangeReportingManager}
                onChangeRole={onChangeRole}
                onAddTeam={onAddTeam}
                onRemoveTeam={onRemoveTeam}
                onAddProject={onAddProject}
                onRemoveProject={onRemoveProject}
                onSendMessage={onSendMessage}
                onToggleAccountStatus={onToggleAccountStatus}
                onResetPassword={onResetPassword}
                onArchive={onArchive}
                onRemoveFromCompany={onRemoveFromCompany}
                onOpenChange={setMenuOpen}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═════════════════════════════════════════════════════════════════
   LIST WRAPPER
   ═════════════════════════════════════════════════════════════════ */
function PeopleRow({
  people: peopleProp,
  search = "",
  statusFilter = "All Status",
  roleFilter = "All Roles",
  departmentFilter = "All Departments",
  sortFilter = "",
  availableDepartments = DEFAULT_DEPARTMENTS,
  availableManagers = DEFAULT_MANAGERS,
  availableTeams = DEFAULT_TEAMS,
  availableProjects = DEFAULT_PROJECTS,
  onSelectPerson,
  onEditPerson,
  onChangeJobTitle,
  onChangeDepartment,
  onChangeReportingManager,
  onChangeRole,
  onAddTeam,
  onRemoveTeam,
  onAddProject,
  onRemoveProject,
  onSendMessage,
  onToggleAccountStatus,
  onResetPassword,
  onArchive,
  onRemoveFromCompany,
}: Props) {
  const source = peopleProp && peopleProp.length > 0 ? peopleProp : peopleData;

  let filtered = [...source];

  if (search.trim()) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.globalJobTitle.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q) ||
        p.manager.name.toLowerCase().includes(q),
    );
  }
  if (statusFilter !== "All Status")
    filtered = filtered.filter((p) => p.status === statusFilter);
  if (roleFilter !== "All Roles")
    filtered = filtered.filter((p) => p.role === roleFilter);
  if (departmentFilter !== "All Departments")
    filtered = filtered.filter((p) => p.department === departmentFilter);

  switch (sortFilter) {
    case "Name (A-Z)":
      filtered.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "Name (Z-A)":
      filtered.sort((a, b) => b.name.localeCompare(a.name));
      break;
    case "Highest Productivity":
      filtered.sort((a, b) => b.productivity - a.productivity);
      break;
    case "Highest Workload":
      filtered.sort((a, b) => b.workload - a.workload);
      break;
    case "Managers First":
      filtered.sort((a, b) =>
        a.role === b.role ? 0 : a.role === "MANAGER" ? -1 : 1,
      );
      break;
    case "Highest Completion":
      filtered.sort((a, b) => {
        const rA = a.totalTasks > 0 ? a.completedTasks / a.totalTasks : 0;
        const rB = b.totalTasks > 0 ? b.completedTasks / b.totalTasks : 0;
        return rB - rA;
      });
      break;
  }

  if (filtered.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-20">
        <div className="w-14 h-14 rounded-full bg-[#201E1D] border border-[#2C2C2B] flex items-center justify-center mb-4">
          <UserRound size={20} className="text-[#56534D]" />
        </div>
        <p className="text-[15px] font-medium text-[#8A8780]">
          No people found
        </p>
        <p className="text-[12.5px] text-[#56534D] mt-1">
          Try adjusting your filters
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1320px] mx-auto flex flex-col gap-5 px-4 py-6">
      {filtered.map((person) => (
        <PersonCard
          key={person.id}
          person={person}
          availableDepartments={availableDepartments}
          availableManagers={availableManagers}
          availableTeams={availableTeams}
          availableProjects={availableProjects}
          onSelectPerson={onSelectPerson}
          onEditPerson={onEditPerson}
          onChangeJobTitle={onChangeJobTitle}
          onChangeDepartment={onChangeDepartment}
          onChangeReportingManager={onChangeReportingManager}
          onChangeRole={onChangeRole}
          onAddTeam={onAddTeam}
          onRemoveTeam={onRemoveTeam}
          onAddProject={onAddProject}
          onRemoveProject={onRemoveProject}
          onSendMessage={onSendMessage}
          onToggleAccountStatus={onToggleAccountStatus}
          onResetPassword={onResetPassword}
          onArchive={onArchive}
          onRemoveFromCompany={onRemoveFromCompany}
        />
      ))}
    </div>
  );
}
export default PeopleRow;
