"use client";

import React, { useState } from "react";
import {
  Users,
  FolderOpen,
  CheckCircle2,
  ListTodo,
  Clock,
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
  Flag,
  Tag,
  BarChart2,
  CircleDot,
  UserCircle,
  GitBranch,
  Hourglass,
  AlertTriangle,
} from "lucide-react";

type Project = {
  id: string;
  title: string;
  description: string;
  tags: string[];
  status: string;
  health: string;
  priority: string;
  department: string;
  teams: string[];
  manager: string;
  members: number;
  progress: number;
  completedTasks: number;
  totalTasks: number;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
};

type Props = {
  project: Project;
  onClick: () => void;
};

/* ── Department icon map ── */
const DEPT_CONFIG: Record<string, { icon: React.ReactNode; color: string }> = {
  Engineering: { icon: <Code2 size={17} />, color: "#6DB2F8" },
  Design: { icon: <Palette size={17} />, color: "#B996FF" },
  Marketing: { icon: <Megaphone size={17} />, color: "#F0B85A" },
  Sales: { icon: <TrendingUp size={17} />, color: "#73D29F" },
  Finance: { icon: <BadgeDollarSign size={17} />, color: "#E8B478" },
  HR: { icon: <HeartHandshake size={17} />, color: "#E87878" },
  Operations: { icon: <Cog size={17} />, color: "#6DD2D2" },
  Legal: { icon: <ShieldCheck size={17} />, color: "#B89B72" },
  Product: { icon: <Layers size={17} />, color: "#B996FF" },
};

function getDeptConfig(name: string) {
  for (const key of Object.keys(DEPT_CONFIG)) {
    if (name?.toLowerCase().includes(key.toLowerCase()))
      return DEPT_CONFIG[key];
  }
  return { icon: <Building2 size={17} />, color: "#7A7570" };
}

function getStatusConfig(status: string) {
  switch (status?.toUpperCase()) {
    case "ACTIVE":
      return {
        bg: "rgba(109,178,248,0.09)",
        text: "#6DB2F8",
        border: "rgba(109,178,248,0.20)",
        dot: "#6DB2F8",
      };
    case "COMPLETED":
      return {
        bg: "rgba(115,210,159,0.09)",
        text: "#73D29F",
        border: "rgba(115,210,159,0.20)",
        dot: "#73D29F",
      };
    case "DRAFT":
      return {
        bg: "rgba(120,118,114,0.09)",
        text: "#7A7872",
        border: "rgba(120,118,114,0.20)",
        dot: "#7A7872",
      };
    case "ON_HOLD":
    case "PENDING":
      return {
        bg: "rgba(240,184,90,0.09)",
        text: "#F0B85A",
        border: "rgba(240,184,90,0.20)",
        dot: "#F0B85A",
      };
    case "CANCELLED":
      return {
        bg: "rgba(224,120,120,0.09)",
        text: "#E07878",
        border: "rgba(224,120,120,0.20)",
        dot: "#E07878",
      };
    default:
      return {
        bg: "rgba(120,118,114,0.09)",
        text: "#7A7872",
        border: "rgba(120,118,114,0.20)",
        dot: "#7A7872",
      };
  }
}

function getHealthConfig(health: string) {
  switch (health?.toUpperCase()) {
    case "HEALTHY":
      return {
        color: "#73D29F",
        bg: "rgba(115,210,159,0.08)",
        border: "rgba(115,210,159,0.18)",
        dot: "#73D29F",
      };
    case "AT_RISK":
      return {
        color: "#F0B85A",
        bg: "rgba(240,184,90,0.08)",
        border: "rgba(240,184,90,0.18)",
        dot: "#F0B85A",
      };
    case "CRITICAL":
      return {
        color: "#E07878",
        bg: "rgba(224,120,120,0.08)",
        border: "rgba(224,120,120,0.18)",
        dot: "#E07878",
      };
    default:
      return {
        color: "#7A7872",
        bg: "rgba(120,118,114,0.08)",
        border: "rgba(120,118,114,0.18)",
        dot: "#7A7872",
      };
  }
}

function getPriorityConfig(priority: string) {
  switch (priority?.toUpperCase()) {
    case "LOW":
      return { color: "#73D29F", label: "Low" };
    case "MEDIUM":
      return { color: "#F0B85A", label: "Medium" };
    case "HIGH":
      return { color: "#E8B478", label: "High" };
    case "CRITICAL":
      return { color: "#E07878", label: "Critical" };
    default:
      return { color: "#7A7872", label: priority };
  }
}

function progressBarColor(v: number) {
  if (v >= 80) return "#73D29F";
  if (v >= 50) return "#F0B85A";
  return "#E07878";
}

const AVATAR_COLORS = [
  "#6DB2F8",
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
function formatDate(date?: string | null) {
  if (!date) return "--";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/* ── GLASS METRIC PILL — neutral rgba style ── */
function MetricPill({
  icon,
  value,
  label,
  iconColor,
}: {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  iconColor: string;
}) {
  return (
    <div
      className="flex flex-col gap-2 px-3.5 py-3 rounded-[11px] flex-1 min-w-0"
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      <span style={{ color: iconColor, opacity: 0.8 }}>{icon}</span>
      <div>
        <p className="text-[20px] font-bold leading-none text-[#C8C3BC]">
          {value}
        </p>
        <p className="text-[10px] text-[#46433F] mt-1 whitespace-nowrap tracking-wide uppercase font-medium">
          {label}
        </p>
      </div>
    </div>
  );
}

/* ── Mini progress stat ── */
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
        <p className="text-[10.5px] font-bold" style={{ color }}>
          {value}%
        </p>
      </div>
      <div
        className="h-[3px] rounded-full"
        style={{ background: "rgba(255,255,255,0.05)" }}
      >
        <div
          className="h-full rounded-full"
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
            : "rgba(255,255,255,0.06)"
          : "rgba(255,255,255,0.03)",
        border: `1px solid ${
          hov
            ? danger
              ? "rgba(220,100,100,0.22)"
              : "rgba(255,255,255,0.10)"
            : "rgba(255,255,255,0.06)"
        }`,
        color: hov ? (danger ? "#D07070" : "#C8C3BC") : "#4E4A46",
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

/* ── Neutral tag ── */
function NeutralTag({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="flex items-center gap-1 px-2 py-0.5 rounded-[5px] text-[10px] font-medium"
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.07)",
        color: "#52504C",
      }}
    >
      {children}
    </span>
  );
}

/* ── Main component ── */
function ProjectRow({ project, onClick }: Props) {
  const [hovered, setHovered] = useState(false);

  const dc = getDeptConfig(project.department);
  const sc = getStatusConfig(project.status);
  const hc = getHealthConfig(project.health);
  const pc = getPriorityConfig(project.priority);
  const ac = avatarColor(project.manager);
  const prgC = progressBarColor(project.progress);

  const completionRate =
    project.totalTasks > 0
      ? Math.round((project.completedTasks / project.totalTasks) * 100)
      : project.progress;

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="rounded-[18px] cursor-pointer transition-colors duration-[200ms]"
      style={{
        background: hovered ? "#232220" : "#1E1D1B",
        border: `1px solid ${hovered ? "#2E2C29" : "#272523"}`,
        padding: "22px 22px 18px 22px",
      }}
    >
      {/* ══ ROW 1: icon + identity | right panel ══ */}
      <div className="flex items-start gap-5">
        {/* LEFT */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-3 mb-4">
            {/* project icon (dept-coloured) */}
            <div
              className="w-[42px] h-[42px] rounded-[12px] flex items-center justify-center flex-shrink-0 transition-colors duration-[200ms]"
              style={{
                background: `${dc.color}14`,
                border: `1px solid ${dc.color}30`,
                color: dc.color,
              }}
            >
              {dc.icon}
            </div>

            <div className="min-w-0 flex-1">
              {/* title + status + health */}
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h2
                  className="text-[17px] font-semibold leading-tight transition-colors duration-[200ms]"
                  style={{ color: hovered ? "#F5F3EF" : "#E8E4DF" }}
                >
                  {project.title}
                </h2>

                {/* status pill */}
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
                    {project.status.charAt(0) +
                      project.status.slice(1).toLowerCase().replace("_", " ")}
                  </span>
                </div>

                {/* health pill */}
                <div
                  className="flex items-center gap-1.5 h-[20px] px-2 rounded-full flex-shrink-0"
                  style={{
                    background: hc.bg,
                    border: `1px solid ${hc.border}`,
                  }}
                >
                  <span
                    className="w-[4px] h-[4px] rounded-full"
                    style={{ background: hc.dot }}
                  />
                  <span
                    className="text-[9.5px] font-semibold"
                    style={{ color: hc.color }}
                  >
                    {project.health.charAt(0) +
                      project.health.slice(1).toLowerCase().replace("_", " ")}
                  </span>
                </div>
              </div>

              {/* description */}
              <p className="text-[12.5px] text-[#4E4A46] leading-relaxed line-clamp-2 max-w-[400px]">
                {project.description || "No description provided."}
              </p>

              {/* Department tag + Teams + date row */}
              <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                {/* Department label+value */}
                <NeutralTag>
                  <Building2 size={9} />
                  <span className="text-[#3A3835]">Dept</span>
                  <span className="text-[#6A6660]">{project.department}</span>
                </NeutralTag>

                {/* Teams label+values */}
                {project.teams?.slice(0, 2).map((t) => (
                  <NeutralTag key={t}>
                    <GitBranch size={9} />
                    <span className="text-[#3A3835]">Team</span>
                    <span className="text-[#6A6660]">{t}</span>
                  </NeutralTag>
                ))}
                {project.teams?.length > 2 && (
                  <NeutralTag>+{project.teams.length - 2} teams</NeutralTag>
                )}

                {/* user tags */}
                {project.tags?.slice(0, 2).map((tag) => (
                  <NeutralTag key={tag}>
                    <Tag size={8} />
                    {tag}
                  </NeutralTag>
                ))}
                {project.tags?.length > 2 && (
                  <NeutralTag>+{project.tags.length - 2}</NeutralTag>
                )}
              </div>

              {/* created date */}
              <div className="flex items-center gap-1 mt-2">
                <Calendar size={10} className="text-[#3A3835]" />
                <span className="text-[10.5px] text-[#3A3835]">
                  Created {formatDate(project.createdAt)}
                </span>
              </div>
            </div>
          </div>

          {/* ── METRIC PILLS ── */}
          <div className="flex items-stretch gap-2">
            <MetricPill
              icon={<Users size={12} />}
              value={project.members}
              label="Members"
              iconColor="#95BAE5"
            />
            <MetricPill
              icon={<ListTodo size={12} />}
              value={project.totalTasks}
              label="Total Tasks"
              iconColor="#B996FF"
            />
            <MetricPill
              icon={<CheckCircle2 size={12} />}
              value={project.completedTasks}
              label="Completed"
              iconColor="#73D29F"
            />
            <MetricPill
              icon={<Hourglass size={12} />}
              value={project.totalTasks - project.completedTasks}
              label="Remaining"
              iconColor="#F0B85A"
            />
            <MetricPill
              icon={<BarChart2 size={12} />}
              value={`${completionRate}%`}
              label="Progress"
              iconColor={prgC}
            />
          </div>
        </div>

        {/* RIGHT — manager + progress + priority ── */}
        <div className="flex flex-col gap-2.5 flex-shrink-0 w-[186px]">
          {/* manager card */}
          <div
            className="rounded-[12px] p-3 transition-colors duration-[200ms]"
            style={{
              background: "rgba(255,255,255,0.025)",
              border: `1px solid ${hovered ? "rgba(255,255,255,0.065)" : "rgba(255,255,255,0.04)"}`,
            }}
          >
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.08em] text-[#3A3835] mb-2.5">
              Project Manager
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
                {getInitials(project.manager)}
              </div>
              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold text-[#D5D0C8] truncate">
                  {project.manager}
                </p>
                <p className="text-[10px] text-[#46433F]">Project Lead</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar size={10} className="text-[#3A3835] flex-shrink-0" />
              <p className="text-[10.5px] text-[#46433F]">
                Due{" "}
                <span className="text-[#7A7570]">
                  {formatDate(project.dueDate)}
                </span>
              </p>
            </div>
          </div>

          {/* progress + priority */}
          <div
            className="rounded-[12px] px-3 py-3 flex flex-col gap-3 transition-colors duration-[200ms]"
            style={{
              background: "rgba(255,255,255,0.025)",
              border: `1px solid ${hovered ? "rgba(255,255,255,0.065)" : "rgba(255,255,255,0.04)"}`,
            }}
          >
            <MiniStat
              label="Overall Progress"
              value={project.progress}
              color={prgC}
            />
            <MiniStat
              label="Task Completion"
              value={completionRate}
              color={prgC}
            />

            {/* priority row */}
            <div className="flex items-center justify-between pt-0.5">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.07em] text-[#3A3835]">
                Priority
              </p>
              <div className="flex items-center gap-1">
                <Flag size={9} style={{ color: pc.color }} />
                <span
                  className="text-[10.5px] font-semibold"
                  style={{ color: pc.color }}
                >
                  {pc.label}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── DIVIDER ── */}
      <div
        className="my-4 h-[1px] transition-colors duration-[200ms]"
        style={{ background: hovered ? "#2A2826" : "#252220" }}
      />

      {/* ── BOTTOM ROW: metadata + actions ── */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 flex-wrap">
          <MetaChip
            icon={<Clock size={10} />}
            label="Updated"
            value={formatDate(project.updatedAt)}
          />
          <MetaDot />
          <MetaChip
            icon={<Hash size={10} />}
            label="ID"
            value={project.id.split("_").pop()?.toUpperCase() ?? project.id}
          />
          <MetaDot />
          <MetaChip
            icon={<Users size={10} />}
            label="Team"
            value={`${project.members} members`}
          />
          <MetaDot />
          <div className="flex items-center gap-1.5">
            <Gauge size={10} className="text-[#3A3835]" />
            <span className="text-[10.5px] text-[#3A3835]">Progress</span>
            <span
              className="text-[10.5px] font-semibold ml-0.5"
              style={{ color: prgC }}
            >
              {project.progress}%
            </span>
          </div>
          <MetaDot />
          <div className="flex items-center gap-1.5">
            <Calendar size={10} className="text-[#3A3835]" />
            <span className="text-[10.5px] text-[#3A3835]">Due</span>
            <span className="text-[10.5px] font-medium text-[#54504B] ml-0.5">
              {formatDate(project.dueDate)}
            </span>
          </div>
        </div>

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

export default ProjectRow;
