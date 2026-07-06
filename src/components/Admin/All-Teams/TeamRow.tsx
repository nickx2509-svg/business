"use client";

import React, { useState } from "react";
import {
  Users,
  FolderOpen,
  CheckCircle2,
  ListTodo,
  Clock,
  Mail,
  Calendar,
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
  AlertCircle,
  Zap,
  BarChart2,
  Target,
  Timer,
} from "lucide-react";

type Team = {
  id: string;
  name: string;
  description: string;
  department: string;
  manager: string;
  status: string;
  employees: number;
  projects: number;
  tasks: number;
  completedTasks: number;
  pendingTasks: number;
  productivity: number;
  quality: number;
  workload: number;
  utilization: number;
  focusToday: string;
  createdAt: string;
  updatedAt: string;
};

type Props = {
  team: Team;
  onClick?: () => void;
};

/* ── Department icon map ── */
const DEPT_CONFIG: Record<
  string,
  { icon: React.ReactNode; bg: string; border: string; text: string }
> = {
  Engineering: {
    icon: <Code2 size={18} />,
    bg: "rgba(109,178,248,0.09)",
    border: "rgba(109,178,248,0.20)",
    text: "#6DB2F8",
  },
  Design: {
    icon: <Palette size={18} />,
    bg: "rgba(185,150,255,0.09)",
    border: "rgba(185,150,255,0.20)",
    text: "#B996FF",
  },
  Marketing: {
    icon: <Megaphone size={18} />,
    bg: "rgba(240,184,90,0.09)",
    border: "rgba(240,184,90,0.20)",
    text: "#F0B85A",
  },
  Sales: {
    icon: <TrendingUp size={18} />,
    bg: "rgba(115,210,159,0.09)",
    border: "rgba(115,210,159,0.20)",
    text: "#73D29F",
  },
  Finance: {
    icon: <BadgeDollarSign size={18} />,
    bg: "rgba(232,180,120,0.09)",
    border: "rgba(232,180,120,0.20)",
    text: "#E8B478",
  },
  HR: {
    icon: <HeartHandshake size={18} />,
    bg: "rgba(232,120,120,0.09)",
    border: "rgba(232,120,120,0.20)",
    text: "#E87878",
  },
  Operations: {
    icon: <Cog size={18} />,
    bg: "rgba(109,210,210,0.09)",
    border: "rgba(109,210,210,0.20)",
    text: "#6DD2D2",
  },
  Legal: {
    icon: <ShieldCheck size={18} />,
    bg: "rgba(184,155,114,0.09)",
    border: "rgba(184,155,114,0.20)",
    text: "#B89B72",
  },
  Product: {
    icon: <Layers size={18} />,
    bg: "rgba(109,178,248,0.09)",
    border: "rgba(109,178,248,0.20)",
    text: "#6DB2F8",
  },
};

function getDeptConfig(name: string) {
  for (const key of Object.keys(DEPT_CONFIG)) {
    if (name?.toLowerCase().includes(key.toLowerCase()))
      return DEPT_CONFIG[key];
  }
  return {
    icon: <Building2 size={18} />,
    bg: "rgba(149,186,229,0.09)",
    border: "rgba(149,186,229,0.20)",
    text: "#95BAE5",
  };
}

function getStatusConfig(status: string) {
  switch (status?.toUpperCase()) {
    case "ACTIVE":
      return {
        bg: "rgba(115,210,159,0.09)",
        text: "#73D29F",
        border: "rgba(115,210,159,0.20)",
        dot: "#73D29F",
      };
    case "INACTIVE":
    case "ARCHIVED":
      return {
        bg: "rgba(100,98,94,0.10)",
        text: "#6A6662",
        border: "rgba(100,98,94,0.20)",
        dot: "#6A6662",
      };
    default:
      return {
        bg: "rgba(240,184,90,0.09)",
        text: "#F0B85A",
        border: "rgba(240,184,90,0.20)",
        dot: "#F0B85A",
      };
  }
}

const AVATAR_COLORS = [
  "#95BAE5",
  "#B996FF",
  "#73D29F",
  "#F0B85A",
  "#E87878",
  "#6DD2D2",
  "#B89B72",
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

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function pctBarColor(v: number) {
  if (v >= 80) return "#73D29F";
  if (v >= 60) return "#F0B85A";
  return "#E07878";
}

/* ── Metric pill — blue-tinted glass style ── */
function MetricPill({
  icon,
  value,
  label,
  iconColor,
  iconBg,
  iconBorder,
  hovered,
}: {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  iconColor: string;
  iconBg: string;
  iconBorder: string;
  hovered: boolean;
}) {
  return (
    <div
      className="flex flex-col gap-2 px-3.5 py-3 rounded-[12px] transition-colors duration-[200ms] flex-1 min-w-0"
      style={{
        background: hovered
          ? "rgba(149,186,229,0.055)"
          : "rgba(149,186,229,0.03)",
        border: `1px solid ${hovered ? "rgba(149,186,229,0.14)" : "rgba(149,186,229,0.08)"}`,
      }}
    >
      <div
        className="w-[26px] h-[26px] rounded-[7px] flex items-center justify-center"
        style={{
          background: iconBg,
          border: `1px solid ${iconBorder}`,
          color: iconColor,
        }}
      >
        {icon}
      </div>
      <div>
        <p
          className="text-[20px] font-bold leading-none"
          style={{ color: hovered ? "#EAE6E0" : "#C8C3BC" }}
        >
          {value}
        </p>
        <p className="text-[10.5px] text-[#46433F] mt-1 whitespace-nowrap">
          {label}
        </p>
      </div>
    </div>
  );
}

/* ── Mini stat bar for productivity / quality / workload ── */
function MiniStat({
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
        <p className="text-[9.5px] font-semibold uppercase tracking-[0.07em] text-[#3A3835]">
          {label}
        </p>
        <p className="text-[10.5px] font-semibold" style={{ color }}>
          {value}%
        </p>
      </div>
      <div
        className="h-[3px] rounded-full"
        style={{ background: "rgba(255,255,255,0.05)" }}
      >
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${value}%`, background: color }}
        />
      </div>
    </div>
  );
}

/* ── Action button ── */
function ActionBtn({
  icon,
  label,
  visible,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  visible: boolean;
  danger?: boolean;
}) {
  const [hov, setHov] = useState(false);
  return (
    <button
      title={label}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      className="w-[30px] h-[30px] rounded-[8px] flex items-center justify-center transition-all duration-[180ms]"
      style={{
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? "auto" : "none",
        background: hov
          ? danger
            ? "rgba(220,100,100,0.10)"
            : "rgba(149,186,229,0.08)"
          : "rgba(149,186,229,0.03)",
        border: `1px solid ${hov ? (danger ? "rgba(220,100,100,0.22)" : "rgba(149,186,229,0.16)") : "rgba(149,186,229,0.07)"}`,
        color: hov ? (danger ? "#D07070" : "#95BAE5") : "#4E4A46",
      }}
    >
      {icon}
    </button>
  );
}

/* ── Meta chip ── */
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
      <span className="text-[#3A3835]">{icon}</span>
      <span className="text-[10.5px] text-[#3A3835]">{label}</span>
      <span className="text-[10.5px] text-[#54504B] font-medium">{value}</span>
    </div>
  );
}
function MetaDot() {
  return (
    <span className="w-[3px] h-[3px] rounded-full bg-[#2C2A27] flex-shrink-0" />
  );
}

/* ── Main component ── */
function TeamRow({ team, onClick }: Props) {
  const [hovered, setHovered] = useState(false);
  const dc = getDeptConfig(team.department);
  const sc = getStatusConfig(team.status);
  const ac = avatarColor(team.manager);

  const completionRate =
    team.tasks > 0 ? Math.round((team.completedTasks / team.tasks) * 100) : 0;

  const prodColor = pctBarColor(team.productivity);
  const qualColor = pctBarColor(team.quality);
  const workColor = pctBarColor(100 - team.workload); // inverted — high workload is bad
  const utilColor = pctBarColor(team.utilization);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="rounded-[18px] cursor-pointer transition-colors duration-[200ms]"
      style={{
        background: hovered ? "#232220" : "#1E1D1B",
        border: `1px solid ${hovered ? "#2E2C29" : "#252320"}`,
        padding: "22px 22px 18px 22px",
      }}
    >
      {/* ══ ROW 1: icon + name/description  |  manager panel ══ */}
      <div className="flex items-start gap-5">
        {/* LEFT */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-3 mb-4">
            {/* dept icon square */}
            <div
              className="w-[42px] h-[42px] rounded-[12px] flex items-center justify-center flex-shrink-0 transition-colors duration-[200ms]"
              style={{
                background: hovered ? dc.bg.replace("0.09", "0.14") : dc.bg,
                border: `1px solid ${dc.border}`,
                color: dc.text,
              }}
            >
              {dc.icon}
            </div>

            <div className="min-w-0 flex-1">
              {/* name + status */}
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h2
                  className="text-[17px] font-semibold leading-tight transition-colors duration-[200ms]"
                  style={{ color: hovered ? "#F5F3EF" : "#E8E4DF" }}
                >
                  {team.name}
                </h2>
                <div
                  className="flex items-center gap-1.5 h-[20px] px-2 rounded-full flex-shrink-0"
                  style={{
                    background: sc.bg,
                    border: `1px solid ${sc.border}`,
                  }}
                >
                  <span
                    className="w-[4px] h-[4px] rounded-full"
                    style={{ background: sc.dot }}
                  />
                  <span
                    className="text-[9.5px] font-semibold"
                    style={{ color: sc.text }}
                  >
                    {team.status.charAt(0) + team.status.slice(1).toLowerCase()}
                  </span>
                </div>
              </div>

              {/* description */}
              <p className="text-[12.5px] text-[#4E4A46] leading-relaxed line-clamp-2 max-w-[400px]">
                {team.description || "No description provided."}
              </p>

              {/* department tag + created */}
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                <div
                  className="flex items-center gap-1.5 px-2 py-0.5 rounded-[6px]"
                  style={{
                    background: dc.bg,
                    border: `1px solid ${dc.border}`,
                  }}
                >
                  <Building2 size={10} style={{ color: dc.text }} />
                  <span
                    className="text-[10px] font-semibold"
                    style={{ color: dc.text }}
                  >
                    {team.department}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar size={10} className="text-[#3A3835]" />
                  <span className="text-[10.5px] text-[#3A3835]">
                    Created {formatDate(team.createdAt)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ── METRIC PILLS ── */}
          <div className="flex items-stretch gap-2">
            <MetricPill
              icon={<Users size={12} />}
              value={team.employees}
              label="Members"
              iconColor="#95BAE5"
              iconBg="rgba(149,186,229,0.10)"
              iconBorder="rgba(149,186,229,0.20)"
              hovered={hovered}
            />
            <MetricPill
              icon={<FolderOpen size={12} />}
              value={team.projects}
              label="Projects"
              iconColor="#F0B85A"
              iconBg="rgba(240,184,90,0.09)"
              iconBorder="rgba(240,184,90,0.18)"
              hovered={hovered}
            />
            <MetricPill
              icon={<ListTodo size={12} />}
              value={team.tasks}
              label="Total Tasks"
              iconColor="#B996FF"
              iconBg="rgba(185,150,255,0.09)"
              iconBorder="rgba(185,150,255,0.18)"
              hovered={hovered}
            />
            <MetricPill
              icon={<CheckCircle2 size={12} />}
              value={`${completionRate}%`}
              label="Completed"
              iconColor="#73D29F"
              iconBg="rgba(115,210,159,0.09)"
              iconBorder="rgba(115,210,159,0.18)"
              hovered={hovered}
            />
            <MetricPill
              icon={<AlertCircle size={12} />}
              value={team.pendingTasks}
              label="Pending"
              iconColor="#E87878"
              iconBg="rgba(232,120,120,0.09)"
              iconBorder="rgba(232,120,120,0.18)"
              hovered={hovered}
            />
          </div>
        </div>

        {/* RIGHT — manager card + stat bars */}
        <div className="flex flex-col gap-2.5 flex-shrink-0 w-[186px]">
          {/* manager card */}
          <div
            className="rounded-[12px] p-3 transition-colors duration-[200ms]"
            style={{
              background: hovered
                ? "rgba(149,186,229,0.05)"
                : "rgba(149,186,229,0.025)",
              border: `1px solid ${hovered ? "rgba(149,186,229,0.12)" : "rgba(149,186,229,0.065)"}`,
            }}
          >
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.08em] text-[#3A3835] mb-2.5">
              Team Manager
            </p>
            <div className="flex items-center gap-2 mb-2">
              <div
                className="w-[30px] h-[30px] rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                style={{
                  background: `${ac}1A`,
                  border: `1px solid ${ac}36`,
                  color: ac,
                }}
              >
                {getInitials(team.manager)}
              </div>
              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold text-[#D5D0C8] truncate">
                  {team.manager}
                </p>
                <p className="text-[10px] text-[#46433F]">Team Lead</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <Timer size={10} className="text-[#3A3835] flex-shrink-0" />
              <p className="text-[10.5px] text-[#46433F]">
                Focus: <span className="text-[#95BAE5]">{team.focusToday}</span>{" "}
                today
              </p>
            </div>
          </div>

          {/* productivity + quality + workload mini bars */}
          <div
            className="rounded-[12px] px-3 py-3 flex flex-col gap-2.5 transition-colors duration-[200ms]"
            style={{
              background: hovered
                ? "rgba(149,186,229,0.05)"
                : "rgba(149,186,229,0.025)",
              border: `1px solid ${hovered ? "rgba(149,186,229,0.12)" : "rgba(149,186,229,0.065)"}`,
            }}
          >
            <MiniStat
              label="Productivity"
              value={team.productivity}
              color={prodColor}
            />
            <MiniStat label="Quality" value={team.quality} color={qualColor} />
            <MiniStat
              label="Utilisation"
              value={team.utilization}
              color={utilColor}
            />
          </div>
        </div>
      </div>

      {/* ── DIVIDER ── */}
      <div
        className="my-4 h-[1px] transition-colors duration-[200ms]"
        style={{ background: hovered ? "#2A2826" : "#242220" }}
      />

      {/* ── BOTTOM ROW: metadata + actions ── */}
      <div className="flex items-center justify-between gap-4">
        {/* metadata */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <MetaChip
            icon={<Clock size={10} />}
            label="Updated"
            value={formatDate(team.updatedAt)}
          />
          <MetaDot />
          <MetaChip
            icon={<Hash size={10} />}
            label="ID"
            value={team.id.slice(-6).toUpperCase()}
          />
          <MetaDot />
          <MetaChip
            icon={<Users size={10} />}
            label="Members"
            value={`${team.employees} people`}
          />
          <MetaDot />
          <div className="flex items-center gap-1.5">
            <Gauge size={10} className="text-[#3A3835]" />
            <span className="text-[10.5px] text-[#3A3835]">Workload</span>
            <span
              className="text-[10.5px] font-semibold ml-0.5"
              style={{ color: pctBarColor(100 - team.workload) }}
            >
              {team.workload}%
            </span>
          </div>
          <MetaDot />
          <div className="flex items-center gap-1.5">
            <BarChart2 size={10} className="text-[#3A3835]" />
            <span className="text-[10.5px] text-[#3A3835]">Completion</span>
            <span
              className="text-[10.5px] font-semibold ml-0.5"
              style={{ color: pctBarColor(completionRate) }}
            >
              {completionRate}%
            </span>
          </div>
        </div>

        {/* actions — visible on hover */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <ActionBtn icon={<Eye size={12} />} label="View" visible={hovered} />
          <ActionBtn
            icon={<Pencil size={12} />}
            label="Edit"
            visible={hovered}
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
  );
}

export default TeamRow;
