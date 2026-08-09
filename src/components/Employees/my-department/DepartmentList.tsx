"use client";

import React from "react";
import {
  Building2,
  Users2,
  FolderKanban,
  ListChecks,
  CheckCircle2,
  Hourglass,
  AlertTriangle,
  Crown,
  Wallet,
  Target,
  CalendarPlus,
  Gauge,
  Star,
  Mail,
} from "lucide-react";
import { EmployeeDepartment, employeeDepartment } from "./department.data";

/* ─────────────────────────────────────────────────────────
   PALETTE — same system as EmployeeTeamList. Flat, calm, muted.
   No shadows, no gradients, no 3D.

   card bg          #1C1A19
   card bg hover    #201E1D
   house panel bg   #201E1D
   border           #323230
   border hover     #3A3A39
   inner border     #2C2C2B
   text primary     #EDEBE6
   text muted       #8A8780
   text faint       #56534D
   accent blue      #9EC4F2
   accent clay      #CE7253
   status green     #6FA383
   status amber     #D3A566
   status red       #C97B76
───────────────────────────────────────────────────────── */

interface Props {
  departments?: EmployeeDepartment[];
  search?: string;
  status?: string;
  head?: string;
  sort?: string;
  onSelectDepartment?: (department: EmployeeDepartment) => void;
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

/* cycle avatar tint across the palette for team pills — flat, muted */
const PILL_TONES = ["#9EC4F2", "#CE7253", "#6FA383", "#D3A566", "#8A8780"];

function ProgressRing({ value, color }: { value: number; color: string }) {
  const radius = 22;
  const stroke = 5;
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative w-[52px] h-[52px] shrink-0">
      <svg width="52" height="52" className="-rotate-90">
        <circle
          cx="26"
          cy="26"
          r={normalizedRadius}
          fill="transparent"
          stroke="#2C2C2B"
          strokeWidth={stroke}
        />
        <circle
          cx="26"
          cy="26"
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
        <span className="text-[11px] font-bold" style={{ color }}>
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
      className="flex-1 min-w-[86px] flex flex-col gap-1.5 px-3 py-2.5 rounded-[10px]"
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
      className="flex items-center justify-between gap-4 px-3.5 py-2.5"
      style={{ borderBottom: isLast ? "none" : "1px solid #2C2C2B" }}
    >
      <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.06em] text-[#56534D] font-semibold shrink-0">
        {icon}
        {label}
      </span>
      <span
        className="text-[12px] font-medium truncate text-right"
        style={{ color }}
      >
        {value}
      </span>
    </div>
  );
}

function DepartmentList({
  departments,
  search = "",
  status = "All Status",
  head = "All Heads",
  sort = "Recently Created",
  onSelectDepartment,
}: Props) {
  const sourceDepartments =
    departments && departments.length > 0 ? departments : [employeeDepartment];

  let filtered = [...sourceDepartments];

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

  if (sort === "Most Employees") {
    filtered.sort((a, b) => b.totalEmployees - a.totalEmployees);
  }
  if (sort === "Highest Productivity") {
    filtered.sort((a, b) => b.productivity - a.productivity);
  }
  if (sort === "Recently Created") {
    filtered.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }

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
    <div className="mt-6 flex flex-col gap-4">
      {filtered.map((dept) => {
        const statusStyle = getStatusStyle(dept.status);
        const healthColor = getScoreColor(dept.departmentHealth, 100);
        const productivityColor = getScoreColor(dept.productivity, 100);

        return (
          <div
            key={dept.id}
            onClick={() => onSelectDepartment?.(dept)}
            className="
              group
              rounded-[18px]
              border border-[#323230]
              bg-[#1C1A19]
              hover:bg-[#201E1D]
              hover:border-[#3A3A39]
              px-6 py-6
              cursor-pointer
              transition-colors duration-150
            "
          >
            <div className="flex items-start gap-6 flex-wrap xl:flex-nowrap">
              {/* ── LEFT ── */}
              <div className="min-w-0 flex-1">
                {/* header */}
                <div className="flex items-start gap-3">
                  <div
                    className="w-[40px] h-[40px] rounded-[11px] flex items-center justify-center shrink-0 text-[18px]"
                    style={{
                      background: "rgba(158,196,242,0.10)",
                      border: "1px solid rgba(158,196,242,0.25)",
                    }}
                  >
                    {dept.icon}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="text-[16.5px] font-semibold text-[#EDEBE6] tracking-[-0.01em] truncate">
                        {dept.name}
                      </h3>
                      <span
                        className="px-2 h-[20px] rounded-[6px] flex items-center text-[10px] font-medium tracking-wide shrink-0"
                        style={{
                          background: statusStyle.bg,
                          color: statusStyle.text,
                        }}
                      >
                        {statusStyle.label}
                      </span>
                    </div>

                    <p className="text-[12.5px] text-[#6B6560] leading-snug max-w-[480px] line-clamp-2">
                      {dept.description}
                    </p>
                  </div>

                  <ProgressRing
                    value={dept.departmentHealth}
                    color={healthColor}
                  />
                </div>

                {/* metrics */}
                <div className="flex items-stretch gap-2 mt-4 flex-wrap">
                  <MetricChip
                    icon={<Users2 size={13} />}
                    value={dept.totalEmployees}
                    label="Employees"
                    color="#9EC4F2"
                  />
                  <MetricChip
                    icon={<FolderKanban size={13} />}
                    value={dept.activeProjects}
                    label="Projects"
                    color="#D3A566"
                  />
                  <MetricChip
                    icon={<ListChecks size={13} />}
                    value={dept.activeTasks}
                    label="Active"
                    color="#6FA383"
                  />
                  <MetricChip
                    icon={<CheckCircle2 size={13} />}
                    value={dept.completedThisMonth}
                    label="Done"
                    color="#CE7253"
                  />
                  <MetricChip
                    icon={<Hourglass size={13} />}
                    value={dept.underReview}
                    label="Review"
                    color="#D3A566"
                  />
                  <MetricChip
                    icon={<AlertTriangle size={13} />}
                    value={dept.blockedTasks}
                    label="Blocked"
                    color="#C97B76"
                  />
                </div>

                <div className="h-[1px] bg-[#2C2C2B] my-4" />

                {/* mission — single compact line */}
                <p className="text-[12px] text-[#8A8780] leading-snug mb-4 line-clamp-1">
                  <Target
                    size={11}
                    className="inline mr-1.5 -mt-0.5 text-[#56534D]"
                  />
                  {dept.mission}
                </p>

                {/* teams — highlighted pills instead of a bare count */}
                <div className="mb-4">
                  <p className="text-[9.5px] uppercase tracking-[0.06em] text-[#56534D] font-semibold mb-2 flex items-center gap-1.5">
                    <Users2 size={11} />
                    Teams · {dept.totalTeams}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {dept.teams.map((team, i) => {
                      const tone = PILL_TONES[i % PILL_TONES.length];
                      return (
                        <span
                          key={team.id}
                          className="inline-flex items-center gap-1.5 px-2.5 h-[26px] rounded-[7px] text-[11.5px] font-medium"
                          style={{
                            background: `${tone}1A`,
                            border: `1px solid ${tone}40`,
                            color: tone,
                          }}
                        >
                          {team.name}
                          <span className="opacity-70 text-[10px]">
                            {team.members}
                          </span>
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* current projects — compact rows */}
                <div>
                  <p className="text-[9.5px] uppercase tracking-[0.06em] text-[#56534D] font-semibold mb-2 flex items-center gap-1.5">
                    <FolderKanban size={11} />
                    Current Projects
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {dept.projects.slice(0, 3).map((proj) => {
                      const pStyle = getProjectStatusStyle(proj.status);
                      return (
                        <div
                          key={proj.id}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-[9px]"
                          style={{
                            background: "#201E1D",
                            border: "1px solid #2C2C2B",
                          }}
                        >
                          <span className="text-[12px] font-medium text-[#EDEBE6] truncate flex-1">
                            {proj.name}
                          </span>
                          <span
                            className="px-1.5 h-[18px] rounded-[5px] flex items-center text-[9.5px] font-medium shrink-0"
                            style={{
                              background: pStyle.bg,
                              color: pStyle.text,
                            }}
                          >
                            {proj.status}
                          </span>
                          <div className="w-[56px] h-[4px] rounded-full bg-[#2C2C2B] shrink-0 overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${proj.progress}%`,
                                background: getScoreColor(proj.progress, 100),
                              }}
                            />
                          </div>
                          <span className="text-[10px] text-[#56534D] w-[28px] text-right shrink-0">
                            {proj.progress}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* ── RIGHT: the "house" ── */}
              <div
                className="
                  w-full xl:w-[268px] shrink-0
                  rounded-[14px]
                  border border-[#2C2C2B]
                  bg-[#201E1D]
                  px-4 py-4
                  flex flex-col gap-3.5
                "
              >
                {/* department head */}
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-[34px] h-[34px] rounded-full border flex items-center justify-center shrink-0"
                    style={{
                      background: "rgba(206,114,83,0.12)",
                      borderColor: "rgba(206,114,83,0.30)",
                    }}
                  >
                    <span
                      className="text-[10.5px] font-bold"
                      style={{ color: "#CE7253" }}
                    >
                      {getInitials(dept.departmentHead.name)}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9.5px] uppercase tracking-[0.06em] text-[#56534D] font-semibold flex items-center gap-1">
                      <Crown size={10} />
                      Department Head
                    </p>
                    <p className="text-[13px] font-medium text-[#EDEBE6] truncate">
                      {dept.departmentHead.name}
                    </p>
                    <p className="text-[10.5px] text-[#56534D] truncate">
                      {dept.departmentHead.designation}
                    </p>
                  </div>
                </div>

                <a
                  href={`mailto:${dept.departmentHead.email}`}
                  className="flex items-center gap-1.5 text-[11px] text-[#9EC4F2] truncate -mt-1.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Mail size={11} />
                  {dept.departmentHead.email}
                </a>

                <div className="h-[1px] bg-[#2C2C2B]" />

                {/* org snapshot */}
                <div
                  className="rounded-[12px] overflow-hidden"
                  style={{ border: "1px solid #2C2C2B" }}
                >
                  <InfoListRow
                    icon={<FolderKanban size={11} />}
                    label="Projects"
                    value={String(dept.totalProjects)}
                    color="#D3A566"
                  />
                  <InfoListRow
                    icon={<Gauge size={11} />}
                    label="Productivity"
                    value={`${dept.productivity}%`}
                    color={productivityColor}
                  />
                  <InfoListRow
                    icon={<Star size={11} />}
                    label="Quality"
                    value={`${dept.qualityScore.toFixed(1)} / 5`}
                    color="#D3A566"
                  />
                  <InfoListRow
                    icon={<CalendarPlus size={11} />}
                    label="Since"
                    value={new Date(dept.createdAt).toLocaleDateString(
                      "en-GB",
                      {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      },
                    )}
                    color="#8A8780"
                    isLast
                  />
                </div>

                <div className="h-[1px] bg-[#2C2C2B]" />

                {/* budget */}
                <div>
                  <p className="text-[9.5px] uppercase tracking-[0.06em] text-[#56534D] font-semibold mb-2 flex items-center gap-1.5">
                    <Wallet size={11} />
                    Budget
                  </p>
                  {dept.budget.visible ? (
                    <>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[12.5px] font-semibold text-[#EDEBE6]">
                          {dept.budget.used}
                        </span>
                        <span className="text-[10.5px] text-[#56534D]">
                          of {dept.budget.total}
                        </span>
                      </div>
                      <div className="w-full h-[5px] rounded-full bg-[#1C1A19] overflow-hidden mb-1.5">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${
                              (parseFloat(
                                dept.budget.used.replace(/[^0-9.]/g, ""),
                              ) /
                                parseFloat(
                                  dept.budget.total.replace(/[^0-9.]/g, ""),
                                )) *
                              100
                            }%`,
                            background: "#CE7253",
                          }}
                        />
                      </div>
                      <p className="text-[10.5px] text-[#56534D]">
                        {dept.budget.remaining} remaining
                      </p>
                    </>
                  ) : (
                    <p className="text-[12px] text-[#56534D]">Restricted</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default DepartmentList;
