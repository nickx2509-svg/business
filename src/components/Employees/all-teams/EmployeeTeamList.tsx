"use client";

import React from "react";
import {
  Layers,
  Users2,
  ListChecks,
  UserRound,
  Activity,
  FolderKanban,
  Crown,
  Building2,
  Target,
  Wallet,
  CalendarPlus,
  Calendar,
  CheckCircle2,
  Hourglass,
  AlertTriangle,
  Briefcase,
} from "lucide-react";

/* ─────────────────────────────────────────────────────────
   PALETTE — same as EmployeeProjectList. Flat, calm, muted.
   No shadows, no gradients, no 3D.

   card bg          #1C1A19   (darker flat base)
   card bg hover     #201E1D
   house panel bg    #201E1D
   border            #323230
   border hover      #3A3A39
   inner border      #2C2C2B
   text primary      #EDEBE6
   text muted        #8A8780
   text faint        #56534D
   accent blue       #9EC4F2
   accent clay       #CE7253
   status green      #6FA383  (Active / Online / Completed)
   status amber      #D3A566  (On Hold / In progress)
   status red        #C97B76  (At Risk / Overdue / Offline)
───────────────────────────────────────────────────────── */

interface Teammate {
  name: string;
  role: string;
  status: string;
}

interface MyTasks {
  total: number;
  completed: number;
  inProgress: number;
  overdue: number;
}

export interface Team {
  id: string;
  name: string;
  description: string;
  department: string;
  manager: string;
  role: string;
  status: string;
  joinedDate: string;
  members: number;
  projects: number;
  progress: number;
  teamActiveTasks: number;
  myTasks: MyTasks;
  teammates: Teammate[];
  currentTask: string | null;
  budget: string | null;
  createdAt: string;
}

interface Props {
  teams?: Team[];
  search?: string;
  teamStatus?: string;
  sort?: string;
  onSelectTeam?: (team: Team) => void;
}

/* ── dummy data — exact shape provided, wired in directly, plus
   currentTask / budget / createdAt added to fill the info panel ── */
export const dummyTeams: Team[] = [
  {
    id: "team_1",
    name: "Frontend Team",
    description:
      "Builds and maintains the customer-facing Workforce OS interface.",
    department: "Product Engineering",
    manager: "Sarah Johnson",
    role: "Frontend Engineer",
    status: "ACTIVE",
    joinedDate: "12 Mar 2026",
    members: 8,
    projects: 5,
    progress: 82,
    teamActiveTasks: 24,
    myTasks: { total: 12, completed: 8, inProgress: 3, overdue: 1 },
    teammates: [
      { name: "Sarah Johnson", role: "Engineering Manager", status: "ONLINE" },
      { name: "Alex Carter", role: "Frontend Engineer", status: "Working" },
      { name: "Emily Brown", role: "UI Designer", status: "Online" },
      { name: "David Wilson", role: "QA Engineer", status: "Offline" },
      { name: "David Wilson", role: "QA Engineer", status: "Offline" },
      { name: "Elon Musk", role: "Innovator", status: "Working" },
    ],
    currentTask: "Redesigning the onboarding flow",
    budget: "$85,000",
    createdAt: "10 Jan 2026",
  },
  {
    id: "team_2",
    name: "Platform Team",
    description: "Develops backend services, APIs, and infrastructure.",
    department: "Engineering",
    manager: "Michael Chen",
    role: "Backend Engineer",
    status: "ACTIVE",
    joinedDate: "03 Feb 2026",
    members: 12,
    projects: 7,
    progress: 68,
    teamActiveTasks: 31,
    myTasks: { total: 9, completed: 5, inProgress: 3, overdue: 1 },
    teammates: [
      { name: "Michael Chen", role: "Engineering Manager", status: "Online" },
      { name: "James Walker", role: "Backend Engineer", status: "Working" },
      { name: "Sophia Lee", role: "DevOps Engineer", status: "Online" },
      { name: "Daniel Kim", role: "Backend Engineer", status: "Offline" },
    ],
    currentTask: "Migrating to a microservices architecture",
    budget: "$120,000",
    createdAt: "22 Nov 2025",
  },
];

/* ── status → flat muted tone (same categorical logic as EmployeeProjectList) ── */
function getStatusStyle(status: string) {
  switch (status?.toUpperCase()) {
    case "ACTIVE":
      return { bg: "rgba(111,163,131,0.12)", text: "#6FA383", label: "Active" };
    case "ON_HOLD":
      return {
        bg: "rgba(211,165,102,0.12)",
        text: "#D3A566",
        label: "On Hold",
      };
    case "AT_RISK":
      return {
        bg: "rgba(201,123,118,0.12)",
        text: "#C97B76",
        label: "At Risk",
      };
    default:
      return { bg: "rgba(138,135,128,0.12)", text: "#8A8780", label: status };
  }
}

function getProgressColor(progress: number) {
  if (progress >= 75) return "#6FA383";
  if (progress >= 50) return "#D3A566";
  return "#C97B76";
}

/* normalizes "ONLINE" / "Online" / "Working" / "Offline" into one flat tone + dot */
function getActivityStyle(status: string) {
  const s = status?.toLowerCase();
  if (s === "working")
    return { dot: "#9EC4F2", text: "#9EC4F2", label: "Working" };
  if (s === "online")
    return { dot: "#6FA383", text: "#8A8780", label: "Online" };
  return { dot: "#56534D", text: "#56534D", label: "Offline" };
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/* cycle avatar tint across the palette — flat, muted, no neon */
const AVATAR_TONES = ["#9EC4F2", "#CE7253", "#6FA383", "#8A8780"];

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
      className="flex-1 min-w-[92px] flex flex-col gap-2 px-3.5 py-3 rounded-[10px] transition-colors duration-150"
      style={{ background: "#201E1D", border: "1px solid #2C2C2B" }}
    >
      <span style={{ color }}>{icon}</span>
      <div>
        <p className="text-[20px] font-bold leading-none text-[#EDEBE6] tracking-[-0.01em]">
          {value}
        </p>
        <p className="text-[10px] text-[#56534D] mt-1.5 uppercase tracking-[0.07em] font-semibold">
          {label}
        </p>
      </div>
    </div>
  );
}

/* ── NEW: small progress ring — sits top-right of the header, gives the
   team's overall progress a real, eye-catching home instead of leaving
   the data unused ── */
function ProgressRing({ value, color }: { value: number; color: string }) {
  const radius = 24;
  const stroke = 5;
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative w-[58px] h-[58px] shrink-0">
      <svg width="58" height="58" className="-rotate-90">
        <circle
          cx="29"
          cy="29"
          r={normalizedRadius}
          fill="transparent"
          stroke="#2C2C2B"
          strokeWidth={stroke}
        />
        <circle
          cx="29"
          cy="29"
          r={normalizedRadius}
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

/* ── NEW: label-left / value-right spec row — a different shape than the
   boxed detail cards used on the project page, reads like a settings list ── */
function InfoListRow({
  icon,
  label,
  value,
  color,
  isLast,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
  isLast?: boolean;
}) {
  return (
    <div
      className="flex items-center justify-between gap-4 px-4 py-3"
      style={{ borderBottom: isLast ? "none" : "1px solid #2C2C2B" }}
    >
      <span className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.07em] text-[#56534D] font-semibold shrink-0">
        {icon}
        {label}
      </span>
      <span
        className="text-[12.5px] font-medium truncate text-right"
        style={{ color }}
      >
        {value}
      </span>
    </div>
  );
}

function EmployeeTeamList({
  teams,
  search = "",
  teamStatus = "All Status",
  sort = "",
  onSelectTeam,
}: Props) {
  const sourceTeams = teams && teams.length > 0 ? teams : dummyTeams;

  let filteredTeams = [...sourceTeams];

  if (search) {
    const q = search.toLowerCase();
    filteredTeams = filteredTeams.filter(
      (t) =>
        t.name.toLowerCase().includes(q) || t.manager.toLowerCase().includes(q),
    );
  }

  if (teamStatus && teamStatus !== "All Status") {
    filteredTeams = filteredTeams.filter((t) => t.status === teamStatus);
  }

  if (sort === "Most Members") {
    filteredTeams.sort((a, b) => b.members - a.members);
  }
  if (sort === "Highest Completion") {
    filteredTeams.sort((a, b) => b.progress - a.progress);
  }
  if (sort === "Most Active") {
    filteredTeams.sort((a, b) => b.teamActiveTasks - a.teamActiveTasks);
  }

  if (filteredTeams.length === 0) {
    return (
      <div className="mt-20 flex flex-col items-center justify-center text-center">
        <div className="w-14 h-14 rounded-full bg-[#201E1D] border border-[#2C2C2B] flex items-center justify-center mb-4">
          <Crown size={20} className="text-[#56534D]" />
        </div>
        <p className="text-[15px] font-medium text-[#8A8780]">No teams found</p>
        <p className="text-[13px] text-[#56534D] mt-1">
          Try adjusting your filters
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 flex flex-col gap-4">
      {filteredTeams.map((team) => {
        const statusStyle = getStatusStyle(team.status);
        const progressColor = getProgressColor(team.progress);
        const visibleTeammates = team.teammates.slice(0, 5);
        const extraCount = team.teammates.length - visibleTeammates.length;

        return (
          <div
            key={team.id}
            onClick={() => onSelectTeam?.(team)}
            className="
              group
              rounded-[18px]
              border border-[#323230]
              bg-[#1C1A19]
              hover:bg-[#201E1D]
              hover:border-[#3A3A39]
              px-8 py-7
              cursor-pointer
              transition-colors duration-150
            "
          >
            <div className="flex items-start gap-7 flex-wrap lg:flex-nowrap">
              {/* ── LEFT: redesigned — role/joined pulled up near the
                   title, a progress ring fills the top-right, real metric
                   numbers, and a settings-style info list at the bottom ── */}
              <div className="min-w-0 flex-1">
                <div className="flex items-start gap-3.5">
                  <div
                    className="w-[44px] h-[44px] rounded-[12px] flex items-center justify-center shrink-0"
                    style={{
                      background: "rgba(158,196,242,0.10)",
                      border: "1px solid rgba(158,196,242,0.25)",
                    }}
                  >
                    <Layers size={19} style={{ color: "#9EC4F2" }} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap mb-1.5">
                      <h3 className="text-[18px] font-semibold text-[#EDEBE6] tracking-[-0.01em] truncate">
                        {team.name}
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
                    </div>

                    <p className="text-[13px] text-[#6B6560] leading-relaxed max-w-[440px] mb-2.5">
                      {team.description}
                    </p>

                    {/* role + joined — pulled up next to identity instead
                        of buried mid-card, and now uses real team data */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 h-[24px] rounded-[6px] text-[11px] font-medium"
                        style={{
                          background: "rgba(158,196,242,0.10)",
                          border: "1px solid rgba(158,196,242,0.22)",
                          color: "#9EC4F2",
                        }}
                      >
                        <Briefcase size={11} />
                        {team.role}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-[#56534D]">
                        <Calendar size={11} />
                        Joined {team.joinedDate}
                      </span>
                    </div>
                  </div>

                  {/* progress ring — the field existed but was never
                      rendered before; now it has a real home */}
                  <ProgressRing value={team.progress} color={progressColor} />
                </div>

                {/* metrics — now driven by real team fields instead of
                    hardcoded placeholder numbers */}
                <div className="flex items-stretch gap-2.5 mt-6 flex-wrap">
                  <MetricChip
                    icon={<Users2 size={14} />}
                    value={team.members}
                    label="Members"
                    color="#9EC4F2"
                  />
                  <MetricChip
                    icon={<FolderKanban size={14} />}
                    value={team.projects}
                    label="Projects"
                    color="#D3A566"
                  />
                  <MetricChip
                    icon={<ListChecks size={14} />}
                    value={team.teamActiveTasks}
                    label="Active Tasks"
                    color="#6FA383"
                  />
                  <MetricChip
                    icon={<CheckCircle2 size={14} />}
                    value={team.myTasks.total}
                    label="My Tasks"
                    color="#CE7253"
                  />
                </div>

                <div className="h-[1px] bg-[#2C2C2B] my-6" />

                <div className="mb-6">
                  <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold mb-2 flex items-center gap-1.5">
                    <FolderKanban size={12} />
                    Connected Projects
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <span
                      className="px-3 h-[26px] rounded-[7px] inline-flex items-center text-[12px] font-medium"
                      style={{
                        background: "rgba(138,135,128,0.10)",
                        border: "1px solid rgba(138,135,128,0.22)",
                        color: "#C2BDB6",
                      }}
                    >
                      Workforce OS
                    </span>

                    <span
                      className="px-3 h-[26px] rounded-[7px] inline-flex items-center text-[12px] font-medium"
                      style={{
                        background: "rgba(138,135,128,0.10)",
                        border: "1px solid rgba(138,135,128,0.22)",
                        color: "#C2BDB6",
                      }}
                    >
                      Business Dashboard
                    </span>

                    <span
                      className="px-3 h-[26px] rounded-[7px] inline-flex items-center text-[12px] font-medium"
                      style={{
                        background: "rgba(138,135,128,0.10)",
                        border: "1px solid rgba(138,135,128,0.22)",
                        color: "#C2BDB6",
                      }}
                    >
                      Mobile App
                    </span>
                  </div>
                </div>

                {/* settings-style info list — label left, value right,
                    a different shape than the boxed detail cards used
                    on the project page */}
                <div
                  className="rounded-[14px] overflow-hidden"
                  style={{ border: "1px solid #2C2C2B" }}
                >
                  <InfoListRow
                    icon={<Building2 size={12} />}
                    label="Department"
                    value={team.department}
                    color="#C2BDB6"
                  />
                  <InfoListRow
                    icon={<Wallet size={12} />}
                    label="Team Budget"
                    value={team.budget ?? "No budget provided"}
                    color="#CE7253"
                  />
                  <InfoListRow
                    icon={<Target size={12} />}
                    label="Current Task"
                    value={team.currentTask ?? "No current work"}
                    color="#9EC4F2"
                  />
                  <InfoListRow
                    icon={<CalendarPlus size={12} />}
                    label="Team Created"
                    value={
                      team.createdAt
                        ? new Date(team.createdAt).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "-"
                    }
                    color="#6FA383"
                    isLast
                  />
                </div>
              </div>

              {/* ── RIGHT: unchanged — the "house": manager, teammates, my activity ── */}
              <div
                className="
                  w-full lg:w-[300px] shrink-0
                  rounded-[14px]
                  border border-[#2C2C2B]
                  bg-[#201E1D]
                  px-5 py-5
                  flex flex-col gap-4
                "
              >
                {/* manager */}
                <div className="flex items-center gap-3">
                  <div
                    className="w-[36px] h-[36px] rounded-full border flex items-center justify-center shrink-0"
                    style={{
                      background: "rgba(206,114,83,0.12)",
                      borderColor: "rgba(206,114,83,0.30)",
                    }}
                  >
                    <UserRound size={16} style={{ color: "#CE7253" }} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold">
                      Team Lead
                    </p>
                    <p className="text-[13.5px] font-medium text-[#EDEBE6] truncate">
                      {team.manager}
                    </p>
                  </div>
                </div>

                <div className="h-[1px] bg-[#2C2C2B]" />

                {/* teammates: name, role, AND what they're doing — not just avatars */}
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold mb-2.5 flex items-center gap-1.5">
                    <Users2 size={12} />
                    Teammates
                  </p>
                  <div className="flex flex-col gap-3">
                    {visibleTeammates.map((mate, i) => {
                      const tone = AVATAR_TONES[i % AVATAR_TONES.length];
                      const activity = getActivityStyle(mate.status);
                      return (
                        <div key={i} className="flex items-center gap-2.5">
                          <div
                            className="w-[28px] h-[28px] rounded-full border flex items-center justify-center shrink-0"
                            style={{
                              background: `${tone}1F`,
                              borderColor: `${tone}45`,
                            }}
                          >
                            <span
                              className="text-[9.5px] font-bold"
                              style={{ color: tone }}
                            >
                              {getInitials(mate.name)}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[12.5px] font-medium text-[#EDEBE6] truncate">
                              {mate.name}
                            </p>
                            <p className="text-[11px] text-[#56534D] truncate">
                              {mate.role}
                            </p>
                          </div>
                          <span
                            className="flex items-center gap-1.5 text-[10.5px] font-medium shrink-0"
                            style={{ color: activity.text }}
                          >
                            <span
                              className="w-[6px] h-[6px] rounded-full"
                              style={{ background: activity.dot }}
                            />
                            {activity.label}
                          </span>
                        </div>
                      );
                    })}
                    {extraCount > 0 && (
                      <div className="flex items-center gap-2.5">
                        <div className="w-[28px] h-[28px] rounded-full border border-[#2C2C2B] bg-[#242220] flex items-center justify-center shrink-0">
                          <span className="text-[9.5px] font-semibold text-[#8A8780]">
                            +{extraCount}
                          </span>
                        </div>
                        <span className="text-[12px] text-[#56534D]">
                          {extraCount} more{" "}
                          {extraCount === 1 ? "teammate" : "teammates"}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="h-[1px] bg-[#2C2C2B]" />

                {/* my activity */}
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] text-[#56534D] font-semibold mb-2.5 flex items-center gap-1.5">
                    <Activity size={12} />
                    My Activity
                  </p>
                  <p className="text-[12.5px] text-[#C2BDB6] leading-relaxed">
                    Working on{" "}
                    <span className="text-[#9EC4F2] font-medium">
                      {team.myTasks.inProgress} task
                      {team.myTasks.inProgress === 1 ? "" : "s"}
                    </span>{" "}
                    right now.
                  </p>
                  <div className="flex items-center gap-2 mt-3 flex-wrap">
                    <span
                      className="px-2 h-[22px] rounded-[6px] flex items-center text-[10.5px] font-medium"
                      style={{
                        background: "rgba(111,163,131,0.12)",
                        color: "#6FA383",
                      }}
                    >
                      {team.myTasks.completed} done
                    </span>
                    <span
                      className="px-2 h-[22px] rounded-[6px] flex items-center text-[10.5px] font-medium"
                      style={{
                        background: "rgba(211,165,102,0.12)",
                        color: "#D3A566",
                      }}
                    >
                      {team.myTasks.inProgress} in progress
                    </span>
                    {team.myTasks.overdue > 0 && (
                      <span
                        className="px-2 h-[22px] rounded-[6px] flex items-center text-[10.5px] font-medium"
                        style={{
                          background: "rgba(201,123,118,0.12)",
                          color: "#C97B76",
                        }}
                      >
                        {team.myTasks.overdue} overdue
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default EmployeeTeamList;
