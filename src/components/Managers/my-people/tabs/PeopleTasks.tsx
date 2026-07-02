// PeopleTasks.tsx
"use client";

import React from "react";
import {
  CheckCircle2,
  Clock3,
  AlertTriangle,
  PlayCircle,
  Eye,
  ArrowRight,
} from "lucide-react";

type Props = {
  person?: any;
};

export default function PeopleTasks({ person }: Props) {
  const tasks = person?.tasks ?? [
    {
      id: 1,
      title: "Build Manager Dashboard",
      project: "Workforce OS",
      priority: "High",
      status: "In Progress",
      progress: 72,
      due: "Today",
    },
    {
      id: 2,
      title: "Implement People Drawer",
      project: "Workforce OS",
      priority: "Medium",
      status: "Pending Review",
      progress: 100,
      due: "Tomorrow",
    },
    {
      id: 3,
      title: "Realtime Notifications",
      project: "Employee Mobile App",
      priority: "Critical",
      status: "Blocked",
      progress: 38,
      due: "3 Jul",
    },
    {
      id: 4,
      title: "Fix Timeline Bugs",
      project: "Employee Mobile App",
      priority: "Low",
      status: "Completed",
      progress: 100,
      due: "Completed",
    },
  ];

  const stats = [
    {
      label: "Total",
      value: tasks.length,
      icon: <Clock3 size={17} />,
      color: "text-[#8ABEF5]",
    },
    {
      label: "Completed",
      value: tasks.filter((t) => t.status === "Completed").length,
      icon: <CheckCircle2 size={17} />,
      color: "text-[#73D29F]",
    },
    {
      label: "In Progress",
      value: tasks.filter((t) => t.status === "In Progress").length,
      icon: <PlayCircle size={17} />,
      color: "text-[#F0B85A]",
    },
    {
      label: "Blocked",
      value: tasks.filter((t) => t.status === "Blocked").length,
      icon: <AlertTriangle size={17} />,
      color: "text-[#E6A2A2]",
    },
  ];

  const badge = (s: string) => {
    switch (s) {
      case "Completed":
        return "bg-[rgba(115,210,159,.12)] text-[#73D29F]";
      case "In Progress":
        return "bg-[rgba(109,178,248,.12)] text-[#8ABEF5]";
      case "Pending Review":
        return "bg-[rgba(240,184,90,.12)] text-[#E6BE72]";
      default:
        return "bg-[rgba(185,178,170,.10)] text-[#B9B2AA]";
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-[18px] border border-[#2F2F2C] bg-[#1F1F1D] p-5"
          >
            <div className={s.color}>{s.icon}</div>
            <p className="mt-4 text-[11px] uppercase text-[#6B6762]">
              {s.label}
            </p>
            <h3 className="mt-2 font-heading text-[26px] text-[#F5F3EF]">
              {s.value}
            </h3>
          </div>
        ))}
      </div>

      <div className="rounded-[22px] border border-[#2F2F2C] bg-[#1F1F1D] overflow-hidden">
        <div className="px-6 py-5 border-b border-[#2A2A27]">
          <h2 className="font-heading text-[22px] text-[#F5F3EF]">
            Assigned Tasks
          </h2>
          <p className="mt-1 text-[13px] text-[#7B766F] font-sans">
            Current work assigned to this employee.
          </p>
        </div>

        <div className="divide-y divide-[#2A2A27]">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="px-6 py-5 hover:bg-[#232320] transition-all cursor-pointer"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-[16px] font-semibold text-[#F5F3EF]">
                    {task.title}
                  </h3>
                  <div className="mt-2 flex items-center gap-2 text-[12px] text-[#7C7770]">
                    <span>{task.project}</span>
                    <span>•</span>
                    <span>{task.priority}</span>
                    <span>•</span>
                    <span>Due {task.due}</span>
                  </div>
                </div>

                <div
                  className={
                    "px-3 h-[30px] rounded-full flex items-center text-[11px] " +
                    badge(task.status)
                  }
                >
                  {task.status}
                </div>
              </div>

              <div className="mt-5">
                <div className="flex justify-between mb-2 text-[11px] uppercase text-[#66625D]">
                  <span>Progress</span>
                  <span>{task.progress}%</span>
                </div>

                <div className="h-[7px] rounded-full bg-[#2B2B28] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#6DB2F8]"
                    style={{ width: `${task.progress}%` }}
                  />
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between text-[12px]">
                <div className="flex items-center gap-2 text-[#8A847D]">
                  <Eye size={14} />
                  View Details
                </div>

                <div className="flex items-center gap-2 text-[#8ABEF5]">
                  Open Task
                  <ArrowRight size={14} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
