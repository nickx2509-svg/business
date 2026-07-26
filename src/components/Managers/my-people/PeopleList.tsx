"use client";

import React, { useRef, useState, useEffect } from "react";
import {
  UserRound,
  Users2,
  ListChecks,
  CheckCircle2,
  Hourglass,
  Ban,
  ClipboardCheck,
  FileSearch,
  Mail,
  Hash,
  CalendarPlus,
  Clock,
  Briefcase,
  FolderKanban,
  Gauge,
  ShieldCheck,
  TrendingUp,
  Activity,
  Eye,
  Pencil,
  MoreHorizontal,
  MessageSquare,
  UserPlus,
  UserMinus,
  FolderPlus,
  FolderMinus,
  AlertTriangle,
  Trash2,
  PauseCircle,
  ChevronRight,
  Layers,
  Sparkles,
} from "lucide-react";

/* ─────────────────────────────────────────────────────────
   PALETTE — unchanged, flat, no shadows / no 3D / no scale.
   Only layout, sizing and rhythm have changed.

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
   status green     #6FA383  (Active / Healthy / Completed)
   status amber     #D3A566  (Busy / Watch / In progress)
   status red       #C97B76  (Blocked / At Risk / Overdue)
───────────────────────────────────────────────────────── */

interface TeamAssignment {
  team: string;
  role: string;
}

interface ProjectAssignment {
  project: string;
  status: string;
}

export interface Person {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  employeeId: string;
  role: string;
  globalJobTitle: string;
  department: string;
  status: string;
  executionHealth: string;

  recentActivity: string[];
  teamAssignments: TeamAssignment[];
  projectAssignments: ProjectAssignment[];

  productivity: number;
  quality: number;
  workload: number;

  totalTasks: number;
  completedTasks: number;
  activeTasks: number;
  blockedTasks: number;
  pendingReviews: number;
  pendingApprovals: number;

  focusToday: string;
  focusWeek: string;

  currentTask: string | null;
  currentProject: string | null;

  lastActive: string;
  joinedAt: string;

  // ── suggested optional fields, safe to omit ──
  location?: string; // "Pune, IN" — useful once teams span time zones
  managerName?: string; // who this person reports to
  timezone?: string; // "GMT+5:30" — helps a manager judge "lastActive"
  seniorityLevel?: string; // "L3", "Senior", "Lead" — quick scan of level
  skills?: string[]; // top 3-4 tags, good for staffing decisions
  upcomingLeave?: string | null; // "Out 22–26 Jul" — prevents surprises
  riskReason?: string; // free-text reason behind "At Risk", shown on hover
}

interface Props {
  people?: Person[];
  search?: string;
  statusFilter?: string;
  teamFilter?: string;
  projectFilter?: string;
  sortFilter?: string;
  onSelectPerson?: (person: Person) => void;
  onEditPerson?: (person: Person) => void;
  onSendMessage?: (person: Person) => void;
  onAddToTeam?: (person: Person) => void;
  onRemoveFromTeam?: (person: Person) => void;
  onAddToProject?: (person: Person) => void;
  onRemoveFromProject?: (person: Person) => void;
  onDeactivate?: (person: Person) => void;
  onDelete?: (person: Person) => void;
}

/* ── data — matches the shape supplied ── */
export const people: Person[] = [
  {
    id: "EMP-001",
    name: "Meet Jain",
    email: "meet@company.com",
    avatar: "/avatar.png",
    employeeId: "EMP-001",
    role: "EMPLOYEE",
    globalJobTitle: "Software Engineer",
    department: "Engineering",
    status: "ACTIVE",
    executionHealth: "Healthy",
    recentActivity: [
      "Completed Dashboard Widget",
      "Submitted Authentication Module",
      "Reviewed API Documentation",
      "Started Sprint 18 Planning",
      "Joined AI Platform Team",
    ],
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
    productivity: 94,
    quality: 96,
    workload: 73,
    totalTasks: 148,
    completedTasks: 129,
    activeTasks: 15,
    blockedTasks: 4,
    pendingReviews: 2,
    pendingApprovals: 1,
    focusToday: "5h 28m",
    focusWeek: "24h 15m",
    currentTask: "Dashboard Widgets",
    currentProject: "Workforce OS",
    lastActive: "3 min ago",
    joinedAt: "12 Jan 2025",
  },
  {
    id: "EMP-002",
    name: "Aria Kapoor",
    email: "aria@company.com",
    avatar: "/avatar.png",
    employeeId: "EMP-002",
    role: "EMPLOYEE",
    globalJobTitle: "Product Designer",
    department: "Design",
    status: "BUSY",
    executionHealth: "Watch",
    recentActivity: [
      "Updated Onboarding Flow mockups",
      "Requested review on Mobile App",
      "Commented on Design System tokens",
      "Joined Product Design sync",
    ],
    teamAssignments: [
      { team: "Product Design", role: "Product Designer" },
      { team: "Design System", role: "Contributor" },
    ],
    projectAssignments: [
      { project: "Workforce OS", status: "Working" },
      { project: "Mobile App", status: "Review" },
    ],
    productivity: 81,
    quality: 88,
    workload: 91,
    totalTasks: 96,
    completedTasks: 58,
    activeTasks: 21,
    blockedTasks: 6,
    pendingReviews: 4,
    pendingApprovals: 2,
    focusToday: "3h 42m",
    focusWeek: "18h 05m",
    currentTask: "Onboarding Flow Redesign",
    currentProject: "Mobile App",
    lastActive: "17 min ago",
    joinedAt: "04 Mar 2025",
  },
  {
    id: "EMP-003",
    name: "Daniel Kim",
    email: "daniel@company.com",
    avatar: "/avatar.png",
    employeeId: "EMP-003",
    role: "EMPLOYEE",
    globalJobTitle: "Backend Engineer",
    department: "Engineering",
    status: "AWAY",
    executionHealth: "At Risk",
    recentActivity: [
      "Flagged blocker on Authentication Service",
      "Escalated dependency issue",
      "Paused Sprint 18 tasks",
    ],
    teamAssignments: [
      { team: "Backend Engineering", role: "Backend Engineer" },
    ],
    projectAssignments: [
      { project: "Authentication Service", status: "Blocked" },
    ],
    productivity: 62,
    quality: 74,
    workload: 58,
    totalTasks: 74,
    completedTasks: 41,
    activeTasks: 9,
    blockedTasks: 11,
    pendingReviews: 1,
    pendingApprovals: 0,
    focusToday: "1h 10m",
    focusWeek: "9h 40m",
    currentTask: null,
    currentProject: "Authentication Service",
    lastActive: "2 hours ago",
    joinedAt: "22 Sep 2024",
  },
];

/* ── status → flat muted tone ── */
function getStatusStyle(status: string) {
  switch (status?.toUpperCase()) {
    case "ACTIVE":
      return { bg: "rgba(111,163,131,0.12)", text: "#6FA383", label: "Active" };
    case "BUSY":
      return { bg: "rgba(211,165,102,0.12)", text: "#D3A566", label: "Busy" };
    case "AWAY":
      return { bg: "rgba(201,123,118,0.12)", text: "#C97B76", label: "Away" };
    default:
      return { bg: "rgba(138,135,128,0.12)", text: "#8A8780", label: status };
  }
}

function getHealthStyle(status: string) {
  const s = status?.toLowerCase();
  if (s === "healthy")
    return { bg: "rgba(111,163,131,0.12)", text: "#6FA383", dot: "#6FA383" };
  if (s === "watch")
    return { bg: "rgba(211,165,102,0.12)", text: "#D3A566", dot: "#D3A566" };
  if (s === "at risk")
    return { bg: "rgba(201,123,118,0.12)", text: "#C97B76", dot: "#C97B76" };
  return { bg: "rgba(138,135,128,0.12)", text: "#8A8780", dot: "#8A8780" };
}

function getProjectStatusStyle(status: string) {
  switch (status?.toLowerCase()) {
    case "working":
      return {
        bg: "rgba(211,165,102,0.10)",
        border: "rgba(211,165,102,0.22)",
        text: "#D3A566",
      };
    case "review":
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

function getInitials(name: string) {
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

const AVATAR_TONES = ["#9EC4F2", "#CE7253", "#6FA383", "#8A8780", "#D3A566"];

/* ── section label used inside each of the 3 columns ── */
function ColumnLabel({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold mb-3 flex items-center gap-1.5">
      <span className="text-[#3F3D3A]">{icon}</span>
      {text}
    </p>
  );
}

/* ── bigger metric tile, used in a 2-col grid ── */
function MetricTile({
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
      className="flex items-center gap-2.5 px-3 py-2.5 rounded-[10px]"
      style={{ background: "#201E1D", border: "1px solid #2C2C2B" }}
    >
      <div
        className="w-[26px] h-[26px] rounded-[7px] flex items-center justify-center shrink-0"
        style={{ background: `${color}1A` }}
      >
        <span style={{ color }}>{icon}</span>
      </div>
      <div className="min-w-0 leading-none">
        <p className="text-[15px] font-bold text-[#EDEBE6] leading-none">
          {value}
        </p>
        <p className="text-[9.5px] text-[#56534D] mt-1 uppercase tracking-[0.05em] font-semibold truncate">
          {label}
        </p>
      </div>
    </div>
  );
}

function StatBar({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11px] text-[#8A8780] flex items-center gap-1.5">
          <span style={{ color }}>{icon}</span>
          {label}
        </span>
        <span className="text-[11px] font-semibold" style={{ color }}>
          {value}%
        </span>
      </div>
      <div className="h-[4px] rounded-full bg-[#2C2C2B] overflow-hidden">
        <div
          className="h-full rounded-full transition-[width] duration-300"
          style={{ width: `${value}%`, background: color }}
        />
      </div>
    </div>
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

function IconBtn({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick?: (e: React.MouseEvent) => void;
}) {
  const [hov, setHov] = useState(false);
  return (
    <button
      title={label}
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      className="w-[30px] h-[30px] rounded-[8px] flex items-center justify-center transition-colors duration-150"
      style={{
        background: hov ? "rgba(158,196,242,0.10)" : "#201E1D",
        border: `1px solid ${hov ? "rgba(158,196,242,0.25)" : "#2C2C2B"}`,
        color: hov ? "#9EC4F2" : "#56534D",
      }}
    >
      {icon}
    </button>
  );
}

/* ─────────────────────────────────────────────────────────
   ACTIONS MENU — 3-dot trigger, flat flyout, no clipping.
   Top level: Send Message / Add to Team / Add to Project /
   Danger Zone. Hovering "Add to Team" and "Add to Project"
   reveals a side flyout with the matching "Remove from ..."
   action. Danger Zone sits last with its own flyout.
───────────────────────────────────────────────────────── */
function ActionsMenu({
  person,
  onSendMessage,
  onAddToTeam,
  onRemoveFromTeam,
  onAddToProject,
  onRemoveFromProject,
  onDeactivate,
  onDelete,
}: {
  person: Person;
  onSendMessage?: (p: Person) => void;
  onAddToTeam?: (p: Person) => void;
  onRemoveFromTeam?: (p: Person) => void;
  onAddToProject?: (p: Person) => void;
  onRemoveFromProject?: (p: Person) => void;
  onDeactivate?: (p: Person) => void;
  onDelete?: (p: Person) => void;
}) {
  const [open, setOpen] = useState(false);
  const [flyout, setFlyout] = useState<"team" | "project" | "danger" | null>(
    null,
  );
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setFlyout(null);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const rowBase =
    "w-full flex items-center justify-between gap-2 px-2.5 h-[32px] rounded-[7px] text-[12.5px] font-medium transition-colors duration-100 text-left";

  return (
    <div className="relative" ref={ref}>
      <button
        title="More"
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
          className="absolute right-0 top-[34px] w-[204px] rounded-[10px] p-1.5 z-50"
          style={{
            background: "#201E1D",
            border: "1px solid #323230",
            boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
          }}
        >
          {/* Send Message */}
          <button
            className={rowBase}
            style={{ color: "#C2BDB6" }}
            onMouseEnter={() => setFlyout(null)}
            onClick={() => {
              onSendMessage?.(person);
              setOpen(false);
            }}
          >
            <span className="flex items-center gap-2">
              <MessageSquare size={13} className="text-[#9EC4F2]" />
              Send Message
            </span>
          </button>

          <div className="h-[1px] bg-[#2C2C2B] my-1" />

          {/* Add to Team → flyout: Remove from Team */}
          <div className="relative" onMouseEnter={() => setFlyout("team")}>
            <button
              className={rowBase}
              style={{
                color: "#C2BDB6",
                background:
                  flyout === "team" ? "rgba(158,196,242,0.08)" : "transparent",
              }}
              onClick={() => {
                onAddToTeam?.(person);
                setOpen(false);
              }}
            >
              <span className="flex items-center gap-2">
                <UserPlus size={13} className="text-[#9EC4F2]" />
                Add to Team
              </span>
              <ChevronRight size={12} className="text-[#56534D]" />
            </button>

            {flyout === "team" && (
              <div
                className="absolute right-full top-0 mr-1 w-[190px] rounded-[10px] p-1.5 z-50"
                style={{
                  background: "#201E1D",
                  border: "1px solid #323230",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
                }}
              >
                <button
                  className={rowBase}
                  style={{ color: "#C2BDB6" }}
                  onClick={() => {
                    onRemoveFromTeam?.(person);
                    setOpen(false);
                  }}
                >
                  <span className="flex items-center gap-2">
                    <UserMinus size={13} className="text-[#C97B76]" />
                    Remove from Team
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Add to Project → flyout: Remove from Project */}
          <div className="relative" onMouseEnter={() => setFlyout("project")}>
            <button
              className={rowBase}
              style={{
                color: "#C2BDB6",
                background:
                  flyout === "project"
                    ? "rgba(158,196,242,0.08)"
                    : "transparent",
              }}
              onClick={() => {
                onAddToProject?.(person);
                setOpen(false);
              }}
            >
              <span className="flex items-center gap-2">
                <FolderPlus size={13} className="text-[#9EC4F2]" />
                Add to Project
              </span>
              <ChevronRight size={12} className="text-[#56534D]" />
            </button>

            {flyout === "project" && (
              <div
                className="absolute right-full top-0 mr-1 w-[190px] rounded-[10px] p-1.5 z-50"
                style={{
                  background: "#201E1D",
                  border: "1px solid #323230",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
                }}
              >
                <button
                  className={rowBase}
                  style={{ color: "#C2BDB6" }}
                  onClick={() => {
                    onRemoveFromProject?.(person);
                    setOpen(false);
                  }}
                >
                  <span className="flex items-center gap-2">
                    <FolderMinus size={13} className="text-[#C97B76]" />
                    Remove from Project
                  </span>
                </button>
              </div>
            )}
          </div>

          <div className="h-[1px] bg-[#2C2C2B] my-1" />

          {/* Danger Zone — last, own flyout */}
          <div className="relative" onMouseEnter={() => setFlyout("danger")}>
            <button
              className={rowBase}
              style={{
                color: "#C97B76",
                background:
                  flyout === "danger"
                    ? "rgba(201,123,118,0.08)"
                    : "transparent",
              }}
            >
              <span className="flex items-center gap-2">
                <AlertTriangle size={13} className="text-[#C97B76]" />
                Danger Zone
              </span>
              <ChevronRight size={12} className="text-[#C97B76]" />
            </button>

            {flyout === "danger" && (
              <div
                className="absolute right-full top-0 mr-1 w-[190px] rounded-[10px] p-1.5 z-50"
                style={{
                  background: "#201E1D",
                  border: "1px solid rgba(201,123,118,0.30)",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
                }}
              >
                <button
                  className={rowBase}
                  style={{ color: "#D3A566" }}
                  onClick={() => {
                    onDeactivate?.(person);
                    setOpen(false);
                  }}
                >
                  <span className="flex items-center gap-2">
                    <PauseCircle size={13} />
                    Deactivate
                  </span>
                </button>
                <button
                  className={rowBase}
                  style={{ color: "#C97B76" }}
                  onClick={() => {
                    onDelete?.(person);
                    setOpen(false);
                  }}
                >
                  <span className="flex items-center gap-2">
                    <Trash2 size={13} />
                    Delete Profile
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ManagerPeopleList({
  people: peopleProp,
  search = "",
  statusFilter = "All Status",
  teamFilter = "All Teams",
  projectFilter = "All Projects",
  sortFilter = "",
  onSelectPerson,
  onEditPerson,
  onSendMessage,
  onAddToTeam,
  onRemoveFromTeam,
  onAddToProject,
  onRemoveFromProject,
  onDeactivate,
  onDelete,
}: Props) {
  const sourcePeople =
    peopleProp && peopleProp.length > 0 ? peopleProp : people;

  let filteredPeople = [...sourcePeople];

  if (search.trim()) {
    const q = search.toLowerCase();
    filteredPeople = filteredPeople.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.globalJobTitle.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q),
    );
  }

  if (statusFilter && statusFilter !== "All Status") {
    filteredPeople = filteredPeople.filter((p) => p.status === statusFilter);
  }

  if (teamFilter && teamFilter !== "All Teams") {
    filteredPeople = filteredPeople.filter((p) =>
      p.teamAssignments?.some((t) => t.team === teamFilter),
    );
  }

  if (projectFilter && projectFilter !== "All Projects") {
    filteredPeople = filteredPeople.filter((p) =>
      p.projectAssignments?.some((pr) => pr.project === projectFilter),
    );
  }

  switch (sortFilter) {
    case "Name (A-Z)":
      filteredPeople.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "Name (Z-A)":
      filteredPeople.sort((a, b) => b.name.localeCompare(a.name));
      break;
    case "Highest Productivity":
      filteredPeople.sort((a, b) => b.productivity - a.productivity);
      break;
    case "Highest Workload":
      filteredPeople.sort((a, b) => b.workload - a.workload);
      break;
    case "Highest Completion":
      filteredPeople.sort((a, b) => {
        const rateA = a.totalTasks > 0 ? a.completedTasks / a.totalTasks : 0;
        const rateB = b.totalTasks > 0 ? b.completedTasks / b.totalTasks : 0;
        return rateB - rateA;
      });
      break;
  }

  if (filteredPeople.length === 0) {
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
    <div className="w-full max-w-[1320px] mx-auto flex flex-col gap-5 px-0 py-6 pb-16">
      {filteredPeople.map((person, idx) => {
        const statusStyle = getStatusStyle(person.status);
        const healthStyle = getHealthStyle(person.executionHealth);

        const teamAssignments = person.teamAssignments ?? [];
        const visibleTeams = teamAssignments.slice(0, 3);
        const extraTeams = teamAssignments.length - visibleTeams.length;

        const projectAssignments = person.projectAssignments ?? [];
        const visibleProjects = projectAssignments.slice(0, 3);
        const extraProjects =
          projectAssignments.length - visibleProjects.length;

        const avatarTone = AVATAR_TONES[idx % AVATAR_TONES.length];

        const completionRate =
          person.totalTasks > 0
            ? Math.round((person.completedTasks / person.totalTasks) * 100)
            : 0;

        return (
          <div
            key={person.id}
            onClick={() => onSelectPerson?.(person)}
            className="rounded-[20px] border border-[#323230] bg-[#1C1A19] hover:bg-[#201E1D] hover:border-[#3A3A39] px-6 py-6 cursor-pointer transition-colors duration-150"
          >
            {/* ── IDENTITY HEADER — avatar, name, title, email, badges ── */}
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-4 min-w-0">
                <div
                  className="w-[56px] h-[56px] rounded-full flex items-center justify-center shrink-0 border-2"
                  style={{
                    background: `${avatarTone}1F`,
                    borderColor: `${avatarTone}45`,
                  }}
                >
                  <span
                    className="text-[17px] font-bold"
                    style={{ color: avatarTone }}
                  >
                    {getInitials(person.name)}
                  </span>
                </div>

                <div className="min-w-0">
                  <h3 className="text-[18px] font-semibold text-[#EDEBE6] tracking-[-0.01em] truncate">
                    {person.name}
                  </h3>
                  <p className="text-[13px] text-[#8A8780] truncate mt-0.5">
                    {person.globalJobTitle}{" "}
                    <span className="text-[#3F3D3A] mx-1">·</span>{" "}
                    {person.department}
                  </p>
                  <p className="text-[12px] text-[#56534D] flex items-center gap-1.5 mt-1.5 truncate">
                    <Mail size={11} className="shrink-0" />
                    {person.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span
                  className="px-2.5 h-[24px] rounded-[7px] flex items-center text-[11px] font-medium"
                  style={{
                    background: statusStyle.bg,
                    color: statusStyle.text,
                  }}
                >
                  {statusStyle.label}
                </span>
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 h-[24px] rounded-[7px] text-[11px] font-medium"
                  style={{
                    background: healthStyle.bg,
                    color: healthStyle.text,
                  }}
                >
                  <span
                    className="w-[5px] h-[5px] rounded-full"
                    style={{ background: healthStyle.dot }}
                  />
                  {person.executionHealth}
                </span>
              </div>
            </div>

            {/* ── THREE-COLUMN BODY — Work / Teams & Projects / Focus & Performance ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-6">
              {/* Column 1 — Work Snapshot */}
              <div className="rounded-[14px] border border-[#2C2C2B] bg-[#1C1A19] px-4 py-4">
                <ColumnLabel
                  icon={<ListChecks size={12} />}
                  text="Work Snapshot"
                />
                <div className="grid grid-cols-2 gap-2">
                  <MetricTile
                    icon={<ListChecks size={13} />}
                    value={person.totalTasks}
                    label="Total"
                    color="#9EC4F2"
                  />
                  <MetricTile
                    icon={<CheckCircle2 size={13} />}
                    value={person.completedTasks}
                    label="Done"
                    color="#6FA383"
                  />
                  <MetricTile
                    icon={<Hourglass size={13} />}
                    value={person.activeTasks}
                    label="Active"
                    color="#D3A566"
                  />
                  <MetricTile
                    icon={<Ban size={13} />}
                    value={person.blockedTasks}
                    label="Blocked"
                    color="#CE7253"
                  />
                  <MetricTile
                    icon={<ClipboardCheck size={13} />}
                    value={person.pendingApprovals}
                    label="Approvals"
                    color="#C97B76"
                  />
                  <MetricTile
                    icon={<FileSearch size={13} />}
                    value={person.pendingReviews}
                    label="Reviews"
                    color="#8A8780"
                  />
                </div>
              </div>

              {/* Column 2 — Teams & Projects */}
              <div className="rounded-[14px] border border-[#2C2C2B] bg-[#1C1A19] px-4 py-4">
                <ColumnLabel
                  icon={<Layers size={12} />}
                  text="Teams & Projects"
                />
                <div className="flex flex-col gap-3">
                  <div>
                    <p className="text-[10px] text-[#3F3D3A] font-semibold uppercase tracking-[0.05em] mb-1.5">
                      Teams
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {visibleTeams.map((t, i) => (
                        <span
                          key={`t-${i}`}
                          className="px-2.5 h-[24px] rounded-[7px] inline-flex items-center gap-1.5 text-[11px] font-medium"
                          style={{
                            background: "rgba(138,135,128,0.10)",
                            border: "1px solid rgba(138,135,128,0.20)",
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
                      {extraTeams > 0 && (
                        <span className="px-2 h-[24px] rounded-[7px] inline-flex items-center text-[11px] font-medium text-[#56534D] border border-[#2C2C2B]">
                          +{extraTeams} more
                        </span>
                      )}
                      {visibleTeams.length === 0 && (
                        <span className="text-[11px] text-[#56534D]">
                          No team assigned
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="h-[1px] bg-[#2C2C2B]" />

                  <div>
                    <p className="text-[10px] text-[#3F3D3A] font-semibold uppercase tracking-[0.05em] mb-1.5">
                      Projects
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {visibleProjects.map((pr, i) => {
                        const pStyle = getProjectStatusStyle(pr.status);
                        return (
                          <span
                            key={`p-${i}`}
                            className="px-2.5 h-[24px] rounded-[7px] inline-flex items-center gap-1.5 text-[11px] font-medium"
                            style={{
                              background: pStyle.bg,
                              border: `1px solid ${pStyle.border}`,
                              color: pStyle.text,
                            }}
                          >
                            <FolderKanban size={10} />
                            {pr.project}
                            <span className="opacity-70 font-normal">
                              · {pr.status}
                            </span>
                          </span>
                        );
                      })}
                      {extraProjects > 0 && (
                        <span className="px-2 h-[24px] rounded-[7px] inline-flex items-center text-[11px] font-medium text-[#56534D] border border-[#2C2C2B]">
                          +{extraProjects} more
                        </span>
                      )}
                      {visibleProjects.length === 0 && (
                        <span className="text-[11px] text-[#56534D]">
                          No project assigned
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Column 3 — Focus & Performance */}
              <div className="rounded-[14px] border border-[#2C2C2B] bg-[#201E1D] px-4 py-4">
                <ColumnLabel
                  icon={<Sparkles size={12} />}
                  text="Focus & Performance"
                />

                <div>
                  <p className="text-[10px] text-[#3F3D3A] font-semibold uppercase tracking-[0.05em] mb-1.5 flex items-center gap-1.5">
                    <Briefcase size={10} />
                    Current Focus
                  </p>
                  <p className="text-[13px] font-medium text-[#EDEBE6] truncate">
                    {person.currentTask ?? "No active task"}
                  </p>
                  <div className="flex items-center gap-1.5 mt-2">
                    <span
                      className="px-2 h-[20px] rounded-[6px] flex items-center text-[10px] font-medium"
                      style={{
                        background: "rgba(111,163,131,0.12)",
                        color: "#6FA383",
                      }}
                    >
                      {person.focusToday} today
                    </span>
                    <span
                      className="px-2 h-[20px] rounded-[6px] flex items-center text-[10px] font-medium"
                      style={{
                        background: "rgba(158,196,242,0.12)",
                        color: "#9EC4F2",
                      }}
                    >
                      {person.focusWeek} week
                    </span>
                  </div>
                </div>

                <div className="h-[1px] bg-[#2C2C2B] my-3.5" />

                <div className="flex flex-col gap-2.5">
                  <StatBar
                    icon={<TrendingUp size={10} />}
                    label="Productivity"
                    value={person.productivity}
                    color="#9EC4F2"
                  />
                  <StatBar
                    icon={<ShieldCheck size={10} />}
                    label="Quality"
                    value={person.quality}
                    color="#6FA383"
                  />
                  <StatBar
                    icon={<Gauge size={10} />}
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

                <div className="h-[1px] bg-[#2C2C2B] my-3.5" />

                <div>
                  <p className="text-[10px] text-[#3F3D3A] font-semibold uppercase tracking-[0.05em] mb-1.5 flex items-center gap-1.5">
                    <Activity size={10} />
                    Recent Activity
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {(person.recentActivity ?? []).slice(0, 2).map((a, i) => (
                      <p
                        key={i}
                        className="text-[11.5px] text-[#8A8780] truncate flex items-center gap-1.5"
                      >
                        <span className="w-[3px] h-[3px] rounded-full bg-[#56534D] shrink-0" />
                        {a}
                      </p>
                    ))}
                    {(!person.recentActivity ||
                      person.recentActivity.length === 0) && (
                      <p className="text-[11.5px] text-[#56534D]">
                        No recent activity
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* ── FOOTER — meta + actions ── */}
            <div className="h-[1px] bg-[#2C2C2B] my-5" />
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3 flex-wrap">
                <MetaChip
                  icon={<Hash size={9} />}
                  label="ID"
                  value={getShortId(person.id)}
                />
                <MetaDot />
                <MetaChip
                  icon={<Gauge size={9} />}
                  label="Completion"
                  value={`${completionRate}%`}
                />
                <MetaDot />
                <MetaChip
                  icon={<Clock size={9} />}
                  label="Active"
                  value={person.lastActive}
                />
                <MetaDot />
                <MetaChip
                  icon={<CalendarPlus size={9} />}
                  label="Joined"
                  value={person.joinedAt}
                />
              </div>

              <div
                className="flex items-center gap-1.5"
                onClick={(e) => e.stopPropagation()}
              >
                <IconBtn
                  icon={<Eye size={14} />}
                  label="View"
                  onClick={() => onSelectPerson?.(person)}
                />
                <IconBtn
                  icon={<Pencil size={14} />}
                  label="Edit"
                  onClick={() => onEditPerson?.(person)}
                />
                <ActionsMenu
                  person={person}
                  onSendMessage={onSendMessage}
                  onAddToTeam={onAddToTeam}
                  onRemoveFromTeam={onRemoveFromTeam}
                  onAddToProject={onAddToProject}
                  onRemoveFromProject={onRemoveFromProject}
                  onDeactivate={onDeactivate}
                  onDelete={onDelete}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default ManagerPeopleList;
