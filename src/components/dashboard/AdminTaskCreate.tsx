"use client";

import React, { useMemo, useState } from "react";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";
import { Zap, ShieldCheck } from "lucide-react";
import { DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import axios from "axios";

import { useMembership } from "@/hook/useMembership";

function AdminTaskCreate() {
  // ======================================
  // ✅ GET ALL MEMBERS FROM YOUR HOOK
  // ======================================
  const { member, loading } = useMembership();

  // ======================================
  // ✅ FORM STATES
  // ======================================
  const [title, setTitle] = useState("");

  const [assignedSearch, setAssignedSearch] = useState("");
  const [assignedToUserId, setAssignedToUserId] = useState<string | null>(null);

  const [showSuggestions, setShowSuggestions] = useState(false);

  const [creating, setCreating] = useState(false);

  // ======================================
  // ✅ FILTER USERS BASED ON SEARCH
  // ======================================
  const filteredMembers = useMemo(() => {
    if (!assignedSearch.trim()) return [];

    return (member || []).filter((m: any) =>
      m?.user?.name?.toLowerCase().includes(assignedSearch.toLowerCase()),
    );
  }, [assignedSearch, member]);

  // ======================================
  // ✅ CREATE TASK API CALL
  // ======================================
  async function handleCreateTask() {
    try {
      if (!title.trim()) {
        alert("Mission Objective is required!");
        return;
      }

      setCreating(true);
      console.log("ASSIGNING TO:", assignedToUserId);
      console.log(member);

      await axios.post("/api/tasks", {
        title,
        assignedToUserId,
        priority: "MEDIUM",
        proofRequired: false,
        expectedMinutes: 0,
      });

      alert("Mission deployed 🚀");

      // reset
      setTitle("");
      setAssignedSearch("");
      setAssignedToUserId(null);
      setShowSuggestions(false);
    } catch (err: any) {
      alert(err?.response?.data?.message || "Task create failed");
    } finally {
      setCreating(false);
    }
  }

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
            New Mission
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
        {/* TASK TITLE */}
        <div className="group border-b border-white/10 focus-within:border-blue-500 transition-all py-2">
          <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">
            Mission Objective
          </label>

          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="WHAT NEEDS TO BE DONE?"
            className="w-full bg-transparent py-3 text-xl outline-none placeholder:text-white/10 uppercase font-bold text-white"
          />
        </div>

        {/* ASSIGN USER SEARCH */}
        <div className="relative group border-b border-white/10 focus-within:border-blue-500 transition-all py-2">
          <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">
            Assign Operative
          </label>

          <input
            value={assignedSearch}
            onChange={(e) => {
              setAssignedSearch(e.target.value);
              setAssignedToUserId(null);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            placeholder="TYPE NAME... (RAHUL, ROHAN...)"
            className="w-full bg-transparent py-3 text-lg outline-none placeholder:text-white/10 uppercase font-bold text-white"
          />

          {/* SUGGESTION BOX */}
          {showSuggestions && assignedSearch.trim().length > 0 && (
            <div className="absolute left-0 top-full mt-2 w-full rounded-2xl border border-white/10 bg-black shadow-xl overflow-hidden z-50">
              {/* Loading */}
              {loading && (
                <div className="px-4 py-3 text-sm text-gray-400">
                  Loading members...
                </div>
              )}

              {/* No user */}
              {!loading && filteredMembers.length === 0 && (
                <div className="px-4 py-3 text-sm text-gray-400">
                  No user found
                </div>
              )}

              {/* Users */}
              {!loading &&
                filteredMembers.slice(0, 6).map((m: any) => (
                  <button
                    key={m.user._id}
                    onClick={() => {
                      setAssignedToUserId(m.user._id);
                      setAssignedSearch(m.user.name);

                      // ✅ hide dropdown after selection
                      setShowSuggestions(false);
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-blue-500/10 transition flex justify-between items-center"
                  >
                    <div>
                      <p className="text-sm font-black uppercase">
                        {m.user.name}
                      </p>
                      <p className="text-[10px] text-gray-400 uppercase tracking-widest">
                        {m.role}
                      </p>
                    </div>

                    <span className="text-xs font-mono text-blue-400 uppercase">
                      Select
                    </span>
                  </button>
                ))}
            </div>
          )}

          {/* Selected indicator */}
          {assignedToUserId && (
            <p className="text-[10px] text-green-400 mt-2 font-mono tracking-widest uppercase">
              Selected Operative ID: {assignedToUserId}
            </p>
          )}
        </div>
      </div>

      {/* Global Button Usage */}
      <div className="pt-4">
        <Button
          className="w-full py-5 rounded-2xl text-lg italic shadow-[0_0_40px_rgba(37,99,235,0.15)]"
          onClick={handleCreateTask}
          disabled={creating}
        >
          {creating ? "DEPLOYING..." : "DEPLOY MISSION 🚀"}
        </Button>
      </div>
    </div>
  );
}

export default AdminTaskCreate;
