"use client";

import React, { useState, useEffect } from "react";
import { useMe } from "@/hook/useMe";
import { HoverEffect } from "../ui/card-hover-effect";
import { cn } from "@/lib/utils";
import {
  Play,
  Square,
  Target,
  CheckCircle2,
  TrendingUp,
  BrainCircuit,
  PlusCircle,
  Calendar,
  AlertTriangle,
} from "lucide-react";
import { useTaskModal } from "@/hook/use-task-query";

export default function EmployeeDashboard() {
  const { me } = useMe();
  const [isWorking, setIsWorking] = useState(false);
  const [seconds, setSeconds] = useState(0);

  const openTask = useTaskModal((state) => state.openTask);

  // Timer Logic
  useEffect(() => {
    let interval: any;
    if (isWorking) {
      interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isWorking]);

  const formatTime = (s: number) => {
    return new Date(s * 1000).toISOString().substr(11, 8);
  };

  // The 4 KPI Cards logic
  const kpiItems = [
    {
      id: "start",
      title: "Work Session",
      description: isWorking ? formatTime(seconds) : "00:00:00",
      customElement: (
        <button
          onClick={() => setIsWorking(true)}
          disabled={isWorking}
          className={cn(
            "mt-2 w-full py-2 text-[10px] font-black uppercase tracking-widest border transition-all",
            isWorking
              ? "border-[#2F3336] text-[#71767B] cursor-not-allowed"
              : "border-green-500 text-green-500 hover:bg-green-500/10",
          )}
        >
          {isWorking ? "Session Active" : "Start Day"}
        </button>
      ),
    },
    {
      id: "end",
      title: "Day Status",
      description: isWorking ? "In Progress" : "Shift Ended",
      customElement: (
        <button
          onClick={() => setIsWorking(false)}
          disabled={!isWorking}
          className={cn(
            "mt-2 w-full py-2 text-[10px] font-black uppercase tracking-widest border transition-all",
            !isWorking
              ? "border-[#2F3336] text-[#71767B] cursor-not-allowed"
              : "border-red-500 text-red-500 hover:bg-red-500/10",
          )}
        >
          End Day
        </button>
      ),
    },
    {
      id: "total",
      title: "Today's Tasks",
      description: "8",
      trend: "Assigned",
      link: "/dashboard/tasks",
    },
    {
      id: "done",
      title: "Completed",
      description: "5",
      trend: "62.5%",
      link: "/dashboard/tasks",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-slate-950 text-gray-900 dark:text-gray-100">
      {" "}
      {/* X-Style Header */}
      <header className="sticky top-0 z-30 border-b border-[#2F3336] bg-black/60 backdrop-blur-md px-6 py-3 flex justify-between items-center">
        <div className="flex flex-col">
          <h1 className="text-xl font-bold tracking-tight uppercase italic">
            Workspace
          </h1>
          <span className="text-[10px] text-[#71767B] font-black tracking-widest uppercase">
            Focus Mode
          </span>
        </div>
        {isWorking && (
          <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/50 rounded-full">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-mono text-green-500">
              {formatTime(seconds)}
            </span>
          </div>
        )}
      </header>
      {/* Hero Welcome */}
      <div className="px-6 py-8 border-b border-[#2F3336]">
        <h2 className="text-3xl font-extrabold tracking-tighter italic">
          Welcome, {me?.name || "User"}
        </h2>
        <p className="mt-1 text-[#71767B] text-sm font-medium">
          Dashboard / {isWorking ? "Shift Active" : "Standby"}
        </p>
      </div>
      {/* 4 KPI Grid */}
      <div className="border-b border-[#2F3336]">
        <HoverEffect items={kpiItems} className="py-0" />
      </div>
      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 border-b border-[#2F3336]">
        {/* Productivity Graph */}
        <div className="lg:col-span-2 p-6 border-r border-[#2F3336]">
          <SectionHeader
            icon={<TrendingUp size={14} />}
            title="Performance Graph"
          />
          <div className="h-48 bg-[#080808] border border-[#2F3336] flex items-center justify-center relative overflow-hidden">
            {/* Decorative Grid for X-Style */}
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage:
                  "linear-gradient(#2F3336 1px, transparent 1px), linear-gradient(90deg, #2F3336 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            />
            <span className="text-[#71767B] text-[10px] uppercase font-black tracking-widest z-10">
              Weekly Velocity Chart
            </span>
          </div>
        </div>

        {/* Task Preview */}
        <div className="p-6">
          <SectionHeader icon={<Target size={14} />} title="Top Priorities" />
          <div className="space-y-1 mt-4">
            {["Update Middleware", "Client Feedback", "Bug Squashing"].map(
              (t, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-3 border-b border-[#2F3336] last:border-0 group cursor-pointer"
                >
                  <span className="text-sm font-bold group-hover:text-blue-400 transition-colors">
                    {t}
                  </span>
                  <span className="text-[9px] font-black px-2 py-1 border border-[#2F3336] text-[#71767B]">
                    TODO
                  </span>
                </div>
              ),
            )}
          </div>
        </div>
      </div>
      {/* AI Insight Section */}
      <div className="p-6 border-b border-[#2F3336] bg-gradient-to-r from-black to-[#0A0A0A]">
        <SectionHeader
          icon={<BrainCircuit size={14} className="text-purple-500" />}
          title="AI Coach"
        />
        <div className="mt-4 bg-[#16181C] border-l-2 border-purple-500 p-4">
          <p className="text-xs italic text-zinc-400 leading-relaxed">
            "You usually complete 40% of your tasks by noon. You're slightly
            behind today—tackle the Middleware task first to regain momentum."
          </p>
        </div>
      </div>
      {/* Quick Actions Footer */}
      <footer className="p-4 flex gap-4 justify-center bg-black fixed bottom-0 w-full border-t border-[#2F3336] z-50">
        <button
          onClick={openTask}
          className="bg-black text-white px-8 py-3 rounded-2xl"
        >
          Go
        </button>
        <ActionBtn icon={<Calendar size={14} />} label="Leave" />
        <ActionBtn icon={<AlertTriangle size={14} />} label="Report" />
      </footer>
    </div>
  );
}

const SectionHeader = ({ icon, title }: any) => (
  <div className="flex items-center gap-2 text-[#71767B] uppercase text-[10px] font-black tracking-widest">
    {icon} {title}
  </div>
);

const ActionBtn = ({ icon, label }: any) => (
  <button className="flex items-center gap-2 px-4 py-2 border border-[#2F3336] text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all">
    {icon} {label}
  </button>
);
