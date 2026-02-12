"use client";

import { useCompany } from "@/hook/useCompany";
import { useMe } from "@/hook/useMe";
import { HoverEffect } from "../ui/card-hover-effect";
import { cn } from "@/lib/utils";
import {
  AlertCircle,
  BarChart3,
  BrainCircuit,
  PlusCircle,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import { Header } from "../ui/DashboardHeader";
import { Btn } from "../ui/button";
import { useRouter } from "next/navigation";

export default function DashboardHome() {
  const router = useRouter();
  const { me } = useMe();
  const { company } = useCompany();

  // KPIs focused on Business OS metrics
  const kpiCard = [
    {
      title: "Total Members",
      description: `${company?.maxUser || 0}`, // X style: Large number, small label
      link: "/dashboard/users",
      trend: "Limit Reach",
    },
    {
      title: "Active Today",
      description: `${company?.maxManager || 0}`,
      link: "/dashboard/users",
      trend: "Active",
    },
    {
      title: "Task Completed Today",
      description: "0",
      link: "/dashboard",
      trend: "Live",
    },
    {
      title: "Workforce Health",
      description: "98%",
      link: "/dashboard",
      trend: "+2.1%",
    },
  ];

  return (
    <div className="min-h-screen bg-black">
      {/* X-Style Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-[#2F3336] bg-black/60 backdrop-blur-md px-6 py-3">
        <div className="flex flex-col">
          <h1 className="text-xl font-bold tracking-tight text-white">
            {company?.name || "Dashboard"}
          </h1>
          <span className="text-xs text-[#71767B] font-medium">
            Admin Control Center
          </span>
        </div>
      </header>

      {/* Welcome Section - Reduced padding to match X density */}
      <div className="px-6 py-8 border-b border-[#2F3336]">
        <h2 className="text-3xl font-extrabold tracking-tighter text-white">
          Welcome back, {me?.name}
        </h2>
        <p className="mt-1 text-[#71767B] text-sm font-medium">
          AI-Insights: Your workforce is operating at peak efficiency today.
        </p>
      </div>

      {/* KPI Section - No extra padding, let the grid touch the edges */}
      <div className="w-full">
        <HoverEffect items={kpiCard} className="py-0" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 border-b border-[#2F3336]">
        <div className="lg:col-span-2 p-6 border-r border-[#2F3336]">
          <Header icon={<TrendingUp size={14} />} title="Productivity" />
          <div className="h-48 bg-[#080808] border border-[#2F3336] flex items-center justify-center text-[#71767B] text-xs uppercase tracking-tighter">
            [ Chart Area ]
          </div>
        </div>
        <div className="p-6">
          <Header
            icon={<AlertCircle size={14} className="text-red-500" />}
            title="Alerts"
          />
          {["3 absent", "5 overdue", "2 in red zone"].map((t, i) => (
            <div
              key={i}
              className="py-2 border-b border-[#2F3336] last:border-0 text-sm text-red-400 opacity-80"
            >
              • {t}
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 border-b border-[#2F3336]">
        <div className="p-6 border-r border-[#2F3336] grid grid-cols-2 gap-4">
          <RankList
            title="Top Performers"
            color="text-green-500"
            items={[
              ["Rahul", "92%"],
              ["Aman", "89%"],
            ]}
          />
          <RankList
            title="At Risk"
            color="text-red-500"
            items={[
              ["Rohan", "41%"],
              ["Sameer", "38%"],
            ]}
          />
        </div>
        <div className="p-6 flex flex-col justify-between">
          <Header
            icon={<BrainCircuit size={14} className="text-purple-500" />}
            title="AI Insight"
          />
          <div className="bg-[#16181C]/50 border-l-2 border-purple-500 p-3 text-xs italic text-zinc-400">
            "Team A velocity dropped 12%. Suggest checking task distribution."
          </div>
        </div>
      </div>
      <footer className="p-4 flex gap-4 justify-center bg-black">
        <button
          className="bg-black text-white"
          onClick={() => router.push("/dashboard")}
        >
          Create Task
        </button>

        <Btn icon={<UserPlus size={14} />} label="Invite" />
        <Btn icon={<BarChart3 size={14} />} label="Reports" />
      </footer>
    </div>
  );
}
const RankList = ({ title, color, items }: any) => (
  <div>
    <p className={`text-[9px] font-black mb-2 uppercase ${color}`}>{title}</p>
    {items.map(([n, p]: any) => (
      <div key={n} className="text-sm mb-1">
        {n} <span className="text-[#71767B] ml-1 text-xs">{p}</span>
      </div>
    ))}
  </div>
);
