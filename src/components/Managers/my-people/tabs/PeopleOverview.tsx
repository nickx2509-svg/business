// PeopleOverview.tsx
"use client";

import React from "react";
import {
  User,
  Briefcase,
  FolderKanban,
  Activity,
  Clock3,
  Target,
  CheckCircle2,
  TrendingUp,
  Calendar,
  ShieldCheck,
} from "lucide-react";

type Props = {
  person?: any;
};

export default function PeopleOverview({ person }: Props) {
  const p = person ?? {
    name: "Sarah Johnson",
    designation: "Senior Frontend Engineer",
    email: "sarah@workforceos.com",
    employeeId: "EMP-001",
    team: "Engineering",
    manager: "Emma Wilson",
    projects: ["Workforce OS", "Employee Mobile App"],
    workload: 72,
    productivity: 94,
    quality: 98,
    onTime: 96,
    currentTask: "Build Manager Dashboard",
    focusToday: "5h 12m",
    lastActive: "2 min ago",
    joinedAt: "12 Jan 2025",
    executionHealth: "Healthy",
  };

  const cards = [
    {
      icon: <Activity size={18} />,
      label: "Workload",
      value: p.workload + "%",
      color: "text-[#8ABEF5]",
    },
    {
      icon: <TrendingUp size={18} />,
      label: "Productivity",
      value: p.productivity + "%",
      color: "text-[#73D29F]",
    },
    {
      icon: <CheckCircle2 size={18} />,
      label: "Quality",
      value: p.quality + "%",
      color: "text-[#E6BE72]",
    },
    {
      icon: <Target size={18} />,
      label: "On Time",
      value: p.onTime + "%",
      color: "text-[#B9B2AA]",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-[22px] border border-[#2F2F2C] bg-[#1F1F1D] p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-full bg-[#2A2A27] border border-[#343431] flex items-center justify-center text-[#8ABEF5] text-[24px] font-semibold font-heading">
              SJ
            </div>

            <div>
              <h1 className="font-heading text-[28px] text-[#F5F3EF]">
                {p.name}
              </h1>

              <p className="mt-1 text-[#8A847D] font-sans">{p.designation}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                <Tag icon={<Briefcase size={13} />} text={p.team} />
                <Tag icon={<FolderKanban size={13} />} text={p.projects[0]} />
                <Tag
                  icon={<ShieldCheck size={13} />}
                  text={p.executionHealth}
                />
              </div>
            </div>
          </div>

          <div className="text-right">
            <p className="text-[11px] uppercase tracking-wider text-[#6F6A63]">
              Employee ID
            </p>
            <p className="mt-2 font-mono text-[#D9D5CE]">{p.employeeId}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-[18px] border border-[#2F2F2C] bg-[#1F1F1D] p-5"
          >
            <div className={c.color}>{c.icon}</div>
            <p className="mt-4 text-[12px] uppercase text-[#68645F]">
              {c.label}
            </p>
            <h3 className="mt-2 text-[24px] font-heading text-[#F5F3EF]">
              {c.value}
            </h3>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <Section title="Current Execution">
          <Info
            icon={<Target size={15} />}
            label="Current Task"
            value={p.currentTask}
          />
          <Info
            icon={<Clock3 size={15} />}
            label="Focus Today"
            value={p.focusToday}
          />
          <Info
            icon={<Activity size={15} />}
            label="Last Active"
            value={p.lastActive}
          />
        </Section>

        <Section title="Employee Information">
          <Info icon={<User size={15} />} label="Manager" value={p.manager} />
          <Info
            icon={<Calendar size={15} />}
            label="Joined"
            value={p.joinedAt}
          />
          <Info icon={<Briefcase size={15} />} label="Email" value={p.email} />
        </Section>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[20px] border border-[#2F2F2C] bg-[#1F1F1D] p-6">
      <h2 className="font-heading text-[18px] text-[#F5F3EF]">{title}</h2>
      <div className="mt-5 space-y-4">{children}</div>
    </div>
  );
}

function Info({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-[#2A2A27] pb-3">
      <div className="flex items-center gap-3 text-[#7D7872]">
        {icon}
        <span className="font-sans">{label}</span>
      </div>
      <span className="text-[#ECE8E1] font-medium">{value}</span>
    </div>
  );
}

function Tag({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="h-8 px-3 rounded-full border border-[#343431] bg-[#262624] flex items-center gap-2 text-[12px] text-[#B7B2AB]">
      {icon}
      <span>{text}</span>
    </div>
  );
}
