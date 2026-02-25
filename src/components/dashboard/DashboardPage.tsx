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
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import { useTaskModal } from "@/hook/use-task-query";

// DashboardHome.tsx
export default function DashboardHome() {
  const router = useRouter();
  const { me } = useMe();
  const { company } = useCompany();
  const openTask = useTaskModal((state) => state.openTask);

  const kpiCard = [
    {
      title: "Total Members",
      description: `${company?.maxUser || 0}`,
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
      title: "Task Completed",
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
    // This container creates the "Stable Column" look
    <div className="max-w-screen-xl border-r border-border/40 min-h-screen bg-background">
      {/* Page Header - Flush to top */}
      <div className="sticky top-0 z-30 border-b border-border/40 backdrop-blur-md px-6 py-4 bg-background/80">
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          {company?.name || "Dashboard"}
        </h1>
        <span className="text-xs text-muted-foreground font-mono uppercase tracking-widest">
          Admin Control Center
        </span>
      </div>

      {/* Welcome Section */}
      <div className="px-6 py-10 border-b border-border/40">
        <h2 className="text-4xl font-black tracking-tighter text-foreground">
          Welcome, {me?.name?.split(" ")[0]}
        </h2>
        <p className="mt-2 text-muted-foreground text-sm font-medium max-w-md">
          AI-Insights: Your workforce is operating at peak efficiency today.
        </p>
      </div>

      {/* KPI Grid - No side padding so it hits the borders */}
      <div className="border-b border-border/40">
        <HoverEffect items={kpiCard} className="py-0" />
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 border-b border-border/40">
        <div className="lg:col-span-2 p-8 border-r border-border/40 bg-card/20">
          <Header icon={<TrendingUp size={14} />} title="Productivity" />
          <div className="mt-4 h-64 bg-background border border-border/60 rounded-xl flex items-center justify-center text-muted-foreground text-[10px] uppercase tracking-widest font-bold">
            [ Chart Area ]
          </div>
        </div>

        <div className="p-8">
          <Header
            icon={<AlertCircle size={14} className="text-red-500" />}
            title="Alerts"
          />
          <div className="mt-4 space-y-3">
            {["3 absent", "5 overdue", "2 in red zone"].map((t, i) => (
              <div
                key={i}
                className="flex items-center gap-3 text-sm text-red-500/80 font-medium"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                {t}
              </div>
            ))}
          </div>
        </div>
      </div>

      <footer className="p-8 flex gap-4 bg-background">
        <button
          className="px-6 py-2 bg-primary text-primary-foreground rounded-full font-bold text-sm hover:scale-105 transition-transform"
          onClick={openTask}
        >
          Create Task
        </button>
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
