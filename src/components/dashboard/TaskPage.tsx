"use client";

import React, { useState } from "react";
import {
  Plus,
  Zap,
  Filter,
  MoreHorizontal,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";

// --- Types for the Engine ---
type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE" | "LATE";

interface Task {
  id: string;
  title: string;
  assignee: string;
  status: TaskStatus;
  priority: "HIGH" | "MEDIUM" | "LOW";
  velocity: number; // 0-100 score
}

const TaskPage = () => {
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: "TX-902",
      title: "Optimize MongoDB Aggregation for Insights",
      assignee: "Arjun V.",
      status: "IN_PROGRESS",
      priority: "HIGH",
      velocity: 88,
    },
    {
      id: "TX-899",
      title: "Implement WhatsApp Webhook for Late Alerts",
      assignee: "Sarah K.",
      status: "TODO",
      priority: "MEDIUM",
      velocity: 0,
    },
  ]);

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-[#1D9BF0]/30">
      {/* --- HEADER BLOCK --- */}
      <header className="sticky top-0 z-10 border-b border-[#2F3336] bg-black/80 backdrop-blur-md px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Task Command</h1>
          <p className="text-[11px] font-mono text-gray-500 uppercase tracking-widest mt-1">
            System State:{" "}
            <span className="text-green-500 animate-pulse">Live</span> •
            Workforce Health: 76%
          </p>
        </div>
        <div className="flex gap-2">
          <button className="p-2 border border-[#2F3336] hover:bg-[#181818] rounded-md transition-all">
            <Filter size={18} className="text-gray-400" />
          </button>
          <button className="bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white px-4 py-2 rounded-full font-bold text-sm flex items-center gap-2 transition-transform active:scale-95">
            <Plus size={18} /> New Task
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-12 gap-0 border-x border-[#2F3336] min-h-[calc(100vh-73px)]">
        {/* --- LEFT COLUMN: INPUT & FILTERS (30%) --- */}
        <aside className="col-span-12 lg:col-span-4 border-r border-[#2F3336] p-6 space-y-8">
          <section>
            <label className="text-[10px] font-bold text-gray-500 uppercase mb-4 block tracking-tighter">
              Fast Create
            </label>
            <div className="bg-[#080808] border border-[#2F3336] p-4 rounded-xl focus-within:border-[#1D9BF0] transition-colors">
              <textarea
                placeholder="What needs to be done?"
                className="w-full bg-transparent border-none outline-none text-sm resize-none h-20 placeholder:text-gray-600"
              />
              <div className="flex justify-between items-center mt-2 pt-2 border-t border-[#2F3336]">
                <div className="flex gap-2">
                  <button className="text-[#1D9BF0] p-1.5 hover:bg-[#1D9BF0]/10 rounded-full transition-colors">
                    <Zap size={16} />
                  </button>
                  <button className="text-[#1D9BF0] p-1.5 hover:bg-[#1D9BF0]/10 rounded-full transition-colors">
                    <Clock size={16} />
                  </button>
                </div>
                <button className="bg-white text-black text-xs font-bold px-4 py-1.5 rounded-full hover:bg-gray-200 transition-colors">
                  Post Task
                </button>
              </div>
            </div>
          </section>

          <section>
            <label className="text-[10px] font-bold text-gray-500 uppercase mb-4 block tracking-tighter">
              Priority Matrix
            </label>
            <div className="space-y-2">
              {["High Stress", "Flow State", "Backlog"].map((label) => (
                <div
                  key={label}
                  className="flex justify-between items-center p-3 border border-[#2F3336] rounded-md hover:bg-[#080808] cursor-pointer group"
                >
                  <span className="text-sm text-gray-400 group-hover:text-white transition-colors">
                    {label}
                  </span>
                  <div className="h-1.5 w-10 bg-[#2F3336] rounded-full overflow-hidden">
                    <div className="h-full bg-[#1D9BF0] w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>

        {/* --- RIGHT COLUMN: THE TASK STREAM (70%) --- */}
        <section className="col-span-12 lg:col-span-8">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="border-b border-[#2F3336] p-6 hover:bg-[#050505] transition-all group cursor-pointer"
            >
              <div className="flex items-start gap-4">
                <div className="mt-1">
                  {task.status === "DONE" ? (
                    <CheckCircle2 className="text-green-500" size={20} />
                  ) : (
                    <div className="h-5 w-5 rounded-full border-2 border-[#2F3336] group-hover:border-[#1D9BF0] transition-colors" />
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] font-mono text-gray-500 tracking-tighter uppercase">
                      {task.id} • {task.assignee}
                    </span>
                    <MoreHorizontal
                      className="text-gray-600 hover:text-white"
                      size={16}
                    />
                  </div>
                  <h3 className="text-base font-medium text-gray-100 group-hover:text-white transition-colors">
                    {task.title}
                  </h3>

                  <div className="flex items-center gap-4 mt-4">
                    <div className="flex items-center gap-1.5">
                      <div
                        className={`h-1.5 w-1.5 rounded-full ${task.status === "IN_PROGRESS" ? "bg-blue-500 animate-pulse" : "bg-gray-600"}`}
                      />
                      <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
                        {task.status.replace("_", " ")}
                      </span>
                    </div>
                    {task.priority === "HIGH" && (
                      <div className="flex items-center gap-1 text-orange-500 text-[10px] font-bold uppercase italic">
                        <AlertCircle size={12} /> Critical Path
                      </div>
                    )}
                    <div className="ml-auto flex items-center gap-2">
                      <span className="text-[10px] font-mono text-gray-600">
                        VELOCITY
                      </span>
                      <span className="text-[10px] font-mono text-[#1D9BF0] font-bold">
                        {task.velocity}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
};

export default TaskPage;
