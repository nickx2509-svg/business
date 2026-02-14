"use client";

import { useCompany } from "@/hook/useCompany";
import { useMe } from "@/hook/useMe";
import { HoverEffect } from "../ui/card-hover-effect";
import {
  AlertCircle,
  BarChart3,
  BrainCircuit,
  PlusCircle,
  TrendingUp,
  Users,
} from "lucide-react";
import { Header } from "../ui/DashboardHeader"; // Custom header component
import { Button } from "../ui/button"; // Custom button component
import { useTaskModal } from "@/hook/use-task-query";

export default function ManagerDashboard() {
  const { me } = useMe();
  const { company } = useCompany();

  const openTask = useTaskModal((state) => state.openTask);
  // MANAGER DATA (Scope: Team Only)
  const teamKPIs = [
    {
      title: "Team Members",
      description: "8",
      link: "/dashboard/team",
      trend: "Full",
    },
    {
      title: "Active Today",
      description: "7",
      link: "/dashboard/team",
      trend: "Live",
    },
    {
      title: "Team Tasks",
      description: "24",
      link: "/dashboard/tasks",
      trend: "Today",
    },
    {
      title: "Team Health",
      description: "92%",
      link: "/dashboard/insights",
      trend: "+1.2%",
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white font-sans">
      {/* HEADER: Scope changed to Team */}
      <header className="sticky top-0 z-30 border-b border-[#2F3336] bg-black/60 backdrop-blur-md px-6 py-3">
        <div className="flex flex-col">
          <h1 className="text-xl font-bold tracking-tight">
            {company?.name || "Workspace"}
          </h1>
          <span className="text-xs text-[#71767B] font-bold uppercase tracking-wider">
            Team Control Page
          </span>
        </div>
      </header>

      {/* WELCOME */}
      <div className="px-6 py-8 border-b border-[#2F3336]">
        <h2 className="text-3xl font-extrabold tracking-tighter italic">
          Manager: {me?.name}
        </h2>
        <p className="mt-1 text-[#71767B] text-sm">
          Your team has completed 85% of assigned tasks for this sprint.
        </p>
      </div>

      {/* KPI GRID */}
      <HoverEffect items={teamKPIs} className="py-0" />

      {/* MIDDLE: TEAM STATS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 border-b border-[#2F3336]">
        <div className="lg:col-span-2 p-6 border-r border-[#2F3336]">
          <SectionHeader
            icon={<TrendingUp size={14} />}
            title="Team Productivity"
          />
          <div className="h-48 bg-[#080808] border border-[#2F3336] flex items-center justify-center text-[#71767B] text-[10px] uppercase tracking-widest">
            [ Last 7 Days Team Tasks ]
          </div>
        </div>
        <div className="p-6">
          <SectionHeader
            icon={<AlertCircle size={14} className="text-yellow-500" />}
            title="Team Alerts"
          />
          {["1 member absent", "4 tasks late", "1 member blocked"].map(
            (t, i) => (
              <div
                key={i}
                className="py-2 border-b border-[#2F3336] last:border-0 text-sm text-zinc-400 opacity-90"
              >
                • {t}
              </div>
            ),
          )}
        </div>
      </div>

      {/* BOTTOM: TASK SNAPSHOT & AI */}
      <div className="grid grid-cols-1 lg:grid-cols-2 border-b border-[#2F3336]">
        <div className="p-6 border-r border-[#2F3336]">
          <SectionHeader icon={<Users size={14} />} title="Task Snapshot" />
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="border border-[#2F3336] p-3">
              <p className="text-[10px] text-[#71767B] uppercase font-bold">
                In Progress
              </p>
              <p className="text-xl font-bold">12</p>
            </div>
            <div className="border border-[#2F3336] p-3">
              <p className="text-[10px] text-[#71767B] uppercase font-bold">
                Late
              </p>
              <p className="text-xl font-bold text-red-500">4</p>
            </div>
          </div>
        </div>
        <div className="p-6 flex flex-col justify-between">
          <SectionHeader
            icon={<BrainCircuit size={14} className="text-purple-500" />}
            title="Team AI Intelligence"
          />
          <div className="bg-[#16181C]/50 border-l-2 border-purple-500 p-3 text-xs italic text-zinc-400">
            "Productivity dropped after 2PM. Suggest a quick team sync to remove
            blockers."
          </div>
        </div>
      </div>

      {/* FOOTER ACTIONS: Manager specific */}
      <footer className="p-4 flex gap-4 justify-center bg-black">
        <button
          className="bg-black px-12 py-3 rounded-2xl text-white text-lg "
          onClick={openTask}
        >
          GO
        </button>
        <Button />
        <Button />
      </footer>
    </div>
  );
}

// Minimal Internal Helper for Labels
const SectionHeader = ({ icon, title }: any) => (
  <div className="flex items-center gap-2 mb-4 text-[#71767B] uppercase text-[10px] font-black tracking-widest">
    {icon} {title}
  </div>
);
