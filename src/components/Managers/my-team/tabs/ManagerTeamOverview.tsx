"use client";

import React from "react";
import {
  Users,
  Briefcase,
  Target,
  Clock3,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  User,
  Building2,
  Zap,
  TrendingUp,
} from "lucide-react";
import { useTeamOverview } from "../../../../hook/manager/all-teams/useTeamOverview";

type Props = { teamId: any };

/* ── helpers ── */
function getProgressColor(rate: number) {
  if (rate >= 75) return "#73D29F";
  if (rate >= 50) return "#F0B85A";
  return "#E87B7B";
}

function getHealthStyle(health: string) {
  if (health === "Healthy")
    return {
      bg: "rgba(115,210,159,0.08)",
      text: "#73D29F",
      border: "rgba(115,210,159,0.18)",
      icon: CheckCircle2,
    };
  if (health === "Stable")
    return {
      bg: "rgba(240,184,90,0.08)",
      text: "#F0B85A",
      border: "rgba(240,184,90,0.18)",
      icon: Activity,
    };
  return {
    bg: "rgba(232,123,123,0.08)",
    text: "#E87B7B",
    border: "rgba(232,123,123,0.18)",
    icon: AlertTriangle,
  };
}

function getStatusStyle(status: string) {
  if (status === "ACTIVE")
    return {
      bg: "rgba(115,210,159,0.08)",
      text: "#73D29F",
      border: "rgba(115,210,159,0.18)",
      dot: "#73D29F",
    };
  if (status === "PENDING")
    return {
      bg: "rgba(240,184,90,0.08)",
      text: "#F0B85A",
      border: "rgba(240,184,90,0.18)",
      dot: "#F0B85A",
    };
  return {
    bg: "rgba(232,123,123,0.08)",
    text: "#E87B7B",
    border: "rgba(232,123,123,0.18)",
    dot: "#E87B7B",
  };
}

function formatDate(d: string | Date) {
  return new Date(d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function timeAgo(d: string | Date) {
  const diff = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function getActivityDot(type: string) {
  const map: Record<string, string> = {
    TASK_CREATED: "#6DB2F8",
    TASK_VERIFIED: "#73D29F",
    TASK_REJECTED: "#E87B7B",
    TASK_PROOF_ADDED: "#F0B85A",
    TASK_STARTED: "#B996FF",
    TASK_COMMITTED: "#F0B85A",
    TASK_BLOCKED: "#E87B7B",
  };
  return map[type] ?? "#66625D";
}

/* ── KPI card ── */
function KpiCard({
  icon: Icon,
  iconColor,
  label,
  value,
  sub,
  warn,
}: {
  icon: React.ElementType;
  iconColor: string;
  label: string;
  value: string | number;
  sub?: string;
  warn?: boolean;
}) {
  return (
    <div className="rounded-[18px] border border-[#252522] bg-[#1A1A18] p-5 flex flex-col gap-3 hover:border-[#2E2E2B] transition-colors duration-200">
      <div
        className="w-[34px] h-[34px] rounded-[10px] flex items-center justify-center"
        style={{
          background: `${iconColor}14`,
          border: `1px solid ${iconColor}28`,
        }}
      >
        <Icon size={16} style={{ color: iconColor }} />
      </div>
      <div>
        <p className="text-[10px] uppercase tracking-[0.07em] text-[#56524C] font-semibold mb-1.5">
          {label}
        </p>
        <h3
          className="text-[26px] font-semibold leading-none"
          style={{ color: warn && Number(value) > 0 ? "#E87B7B" : "#F5F3EF" }}
        >
          {value}
        </h3>
        {sub && <p className="text-[11px] text-[#56524C] mt-1.5">{sub}</p>}
      </div>
    </div>
  );
}

/* ── info row ── */
function InfoRow({
  icon: Icon,
  label,
  value,
  valueColor,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-[#212120] last:border-0">
      <div className="flex items-center gap-2.5">
        <Icon size={13} className="text-[#56524C] flex-shrink-0" />
        <span className="text-[12px] text-[#66625D]">{label}</span>
      </div>
      <span
        className="text-[13px] font-medium truncate text-right"
        style={{ color: valueColor || "#C8C4BE" }}
      >
        {value}
      </span>
    </div>
  );
}

/* ── section header ── */
function SectionHeader({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-5">
      <h3 className="text-[13px] font-semibold text-[#D5D1CB]">{title}</h3>
      {sub && <p className="text-[11px] text-[#56524C] mt-0.5">{sub}</p>}
    </div>
  );
}

/* ── skeleton loader ── */
function Skeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-[120px] rounded-[20px] bg-[#1E1E1C]" />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-[110px] rounded-[18px] bg-[#1E1E1C]" />
        ))}
      </div>
      <div className="h-[80px] rounded-[20px] bg-[#1E1E1C]" />
      <div className="grid xl:grid-cols-2 gap-4">
        <div className="h-[200px] rounded-[20px] bg-[#1E1E1C]" />
        <div className="h-[200px] rounded-[20px] bg-[#1E1E1C]" />
      </div>
    </div>
  );
}

/* ── main component ── */
function ManagerTeamOverview({ teamId }: Props) {
  const { team, activities, loading } = useTeamOverview(teamId);

  if (loading) return <Skeleton />;
  if (!team)
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-12 h-12 rounded-full bg-[#1E1E1C] border border-[#252522] flex items-center justify-center mb-4">
          <Users size={18} className="text-[#504E4A]" />
        </div>
        <p className="text-[14px] font-medium text-[#8A847D]">Team not found</p>
      </div>
    );

  const progressColor = getProgressColor(team.completionRate);
  const statusStyle = getStatusStyle(team.status);
  const healthStyle = getHealthStyle(team.health);
  const HealthIcon = healthStyle.icon;

  return (
    <div className="space-y-4">
      {/* ── HERO CARD ── */}
      <div className="rounded-[20px] border border-[#252522] bg-[#1A1A18] p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-start gap-4">
            {/* team initial badge */}
            <div className="w-[48px] h-[48px] rounded-[14px] bg-[#222220] border border-[#2A2A27] flex items-center justify-center text-[18px] font-bold text-[#D5D1CB] flex-shrink-0">
              {team.name?.charAt(0) ?? "T"}
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-[0.08em] text-[#56524C] font-semibold mb-1.5">
                Team Overview
              </p>
              <h2 className="text-[22px] font-semibold text-[#F5F3EF] leading-tight">
                {team.name}
              </h2>

              <div className="mt-3 flex items-center gap-2 flex-wrap">
                {/* status */}
                <div
                  className="flex items-center gap-1.5 px-2.5 h-[24px] rounded-full text-[10px] font-semibold border"
                  style={{
                    background: statusStyle.bg,
                    color: statusStyle.text,
                    borderColor: statusStyle.border,
                  }}
                >
                  <span
                    className="w-[5px] h-[5px] rounded-full"
                    style={{ background: statusStyle.dot }}
                  />
                  {team.status}
                </div>

                {/* health */}
                <div
                  className="flex items-center gap-1.5 px-2.5 h-[24px] rounded-full text-[10px] font-semibold border"
                  style={{
                    background: healthStyle.bg,
                    color: healthStyle.text,
                    borderColor: healthStyle.border,
                  }}
                >
                  <HealthIcon size={10} />
                  {team.health}
                </div>
              </div>
            </div>
          </div>

          {/* last activity */}
          <div className="flex flex-col items-end gap-1">
            <p className="text-[10px] uppercase tracking-[0.07em] text-[#56524C] font-semibold">
              Last Active
            </p>
            <p className="text-[13px] font-medium text-[#8A847D]">
              {team.lastActivity ? timeAgo(team.lastActivity) : "No activity"}
            </p>
          </div>
        </div>
      </div>

      {/* ── KPI GRID ── */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <KpiCard
          icon={Users}
          iconColor="#6DB2F8"
          label="Members"
          value={team.members}
          sub="Total headcount"
        />
        <KpiCard
          icon={Briefcase}
          iconColor="#F0B85A"
          label="Active"
          value={team.activeTasks}
          sub="Tasks in progress"
        />
        <KpiCard
          icon={Target}
          iconColor="#73D29F"
          label="Completion"
          value={`${team.completionRate}%`}
          sub="This period"
        />
        <KpiCard
          icon={Clock3}
          iconColor="#E87B7B"
          label="Overdue"
          value={team.overdueTasks}
          sub="Needs attention"
          warn
        />
      </div>

      {/* ── PROGRESS ── */}
      <div className="rounded-[20px] border border-[#252522] bg-[#1A1A18] p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp size={14} style={{ color: progressColor }} />
            <h3 className="text-[13px] font-semibold text-[#D5D1CB]">
              Team Completion Progress
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="text-[12px] font-semibold"
              style={{ color: progressColor }}
            >
              {team.completionRate}%
            </span>
            <span className="text-[11px] text-[#56524C]">
              {team.completedTasks ?? 0} / {team.totalTasks ?? "—"} tasks
            </span>
          </div>
        </div>

        {/* track */}
        <div className="h-[6px] rounded-full bg-[#222220] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${team.completionRate}%`,
              background: progressColor,
            }}
          />
        </div>

        {/* legend */}
        <div className="flex items-center gap-5 mt-3 flex-wrap">
          {[
            { color: "#73D29F", label: "On track  ≥ 75%" },
            { color: "#F0B85A", label: "Moderate  50–74%" },
            { color: "#E87B7B", label: "At risk  < 50%" },
          ].map((l) => (
            <div key={l.label} className="flex items-center gap-1.5">
              <span
                className="w-[6px] h-[6px] rounded-full"
                style={{ background: l.color }}
              />
              <span className="text-[10px] text-[#56524C]">{l.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── INFO + ACTIVITY ── */}
      <div className="grid xl:grid-cols-2 gap-4">
        {/* team info */}
        <div className="rounded-[20px] border border-[#252522] bg-[#1A1A18] p-5">
          <SectionHeader
            title="Team Information"
            sub="Core details about this unit"
          />

          <InfoRow
            icon={User}
            label="Manager"
            value={team.manager?.name ?? "—"}
          />
          <InfoRow
            icon={Building2}
            label="Department"
            value={team.description ?? "—"}
          />
          <InfoRow
            icon={Calendar}
            label="Created"
            value={formatDate(team.createdAt)}
          />
          <InfoRow
            icon={CheckCircle2}
            label="Status"
            value={team.status}
            valueColor={statusStyle.text}
          />
          <InfoRow
            icon={Zap}
            label="Health"
            value={team.health}
            valueColor={healthStyle.text}
          />
        </div>

        {/* recent activity */}
        <div className="rounded-[20px] border border-[#252522] bg-[#1A1A18] p-5">
          <SectionHeader
            title="Recent Activity"
            sub="Latest events from this team"
          />

          {!activities || activities.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-10">
              <Activity size={18} className="text-[#3A3A37] mb-3" />
              <p className="text-[12px] text-[#56524C]">No recent activity</p>
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              {activities.slice(0, 7).map((activity: any, i: number) => {
                const dot = getActivityDot(activity.type);
                const isLast = i === activities.slice(0, 7).length - 1;
                return (
                  <div key={activity._id} className="flex gap-3">
                    {/* dot + line */}
                    <div className="flex flex-col items-center flex-shrink-0 pt-1">
                      <span
                        className="w-[7px] h-[7px] rounded-full flex-shrink-0"
                        style={{ background: dot }}
                      />
                      {!isLast && (
                        <div className="w-[1px] flex-1 min-h-[20px] bg-[#222220] my-1" />
                      )}
                    </div>

                    {/* content */}
                    <div className="pb-3">
                      <p className="text-[12.5px] text-[#C8C4BE] leading-snug">
                        {activity.message}
                      </p>
                      <p className="text-[10.5px] text-[#56524C] mt-1">
                        {timeAgo(activity.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ManagerTeamOverview;
