"use client";

import React from "react";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";
import { Zap, ShieldCheck } from "lucide-react";
import { DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button"; // Your new button

function EmployeeCreateTask() {
  return (
    <div className="bg-black text-white p-6 sm:p-8 space-y-8">
      {/* Accessibility Header */}
      <VisuallyHidden.Root>
        <DialogTitle>Create New Mission</DialogTitle>
      </VisuallyHidden.Root>

      {/* Top Header Section */}
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <h2 className="text-3xl font-black italic tracking-tighter uppercase leading-none">
            Employee dashboard
          </h2>
          <div className="flex items-center gap-2 text-blue-500">
            <ShieldCheck size={14} />
            <p className="text-[10px] font-mono tracking-[0.3em] uppercase">
              Admin_Override: Active
            </p>
          </div>
        </div>
        <div className="p-3 bg-blue-600/10 rounded-2xl">
          <Zap className="text-blue-500 size-6" fill="currentColor" />
        </div>
      </div>

      {/* Input Fields */}
      <div className="space-y-6">
        <div className="group border-b border-white/10 focus-within:border-blue-500 transition-all py-2">
          <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">
            Mission Objective
          </label>
          <input
            autoFocus
            placeholder="WHAT NEEDS TO BE DONE?"
            className="w-full bg-transparent py-3 text-xl outline-none placeholder:text-white/10 uppercase font-bold text-white"
          />
        </div>

        <div className="group border-b border-white/10 focus-within:border-blue-500 transition-all py-2">
          <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">
            Assign Operative
          </label>
          <select className="w-full bg-transparent py-3 text-lg outline-none uppercase font-bold text-white cursor-pointer appearance-none">
            <option className="bg-black">Unassigned</option>
            <option className="bg-black text-blue-500">Fleet Commander</option>
            <option className="bg-black text-blue-500">Unit Alpha</option>
          </select>
        </div>
      </div>

      {/* Global Button Usage */}
      <div className="pt-4">
        <Button
          className="w-full py-5 rounded-2xl text-lg italic shadow-[0_0_40px_rgba(37,99,235,0.15)]"
          onClick={() => console.log("Broadcasting Task...")}
        />
      </div>
    </div>
  );
}

export default EmployeeCreateTask;
