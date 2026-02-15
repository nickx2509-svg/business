"use client";

import React, { useMemo, useState } from "react";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";
import { Zap, ShieldCheck, Mic } from "lucide-react";
import { DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import axios from "axios";

import { useMembership } from "@/hook/useMembership";
import { TaskPriority } from "@/model/task.model";
import { Textarea } from "../ui/textarea";

function ManagerCreateTask() {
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
        deadline,
        priority,
        proofRequired,
        expectedMinutes: expectedDate,
        description: description,
      });

      alert("Mission deployed ");

      // reset
      setTitle("");
      setAssignedSearch("");
      Setdescription("");
      setAssignedToUserId(null);
      setShowSuggestions(false);
    } catch (err: any) {
      alert(err?.response?.data?.message || "Task create failed");
    } finally {
      setCreating(false);
    }
  }

  const [priority, setPriority] = useState<TaskPriority>("URGENT");
  const priorities = ["LOW", "HIGH", "MEDIUM", "URGENT"];

  const priorityStyle = {
    LOW: "bg-gray-900",
    MEDIUM: "bg-blue-900",
    HIGH: "bg-orange-900",
    URGENT: "bg-red-900",
  };
  const [description, Setdescription] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [language, setLanguage] = useState("en-US");

  const startListening = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognistion does not support");
      return;
    }
    const recongntion = new SpeechRecognition() as any;
    recongntion.lang = language;
    recongntion.interimResults = false;
    recongntion.continuous = false;

    recongntion.onstart = () => {
      setIsListening(true);
    };
    recongntion.onend = () => {
      setIsListening(false);
    };
    recongntion.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      Setdescription((prev) => prev + " " + transcript);
    };
    recongntion.start();
  };
  const [deadline, setDeadline] = useState("");
  const [expectedDate, setexpectedDate] = useState();
  const [proofRequired, setProofRequired] = useState();

  return (
    <div className="bg-black text-white p-6 sm:p-8 space-y-8">
      {/* Accessibility Header */}
      <VisuallyHidden.Root>
        <DialogTitle>Create New Mission</DialogTitle>
      </VisuallyHidden.Root>

      {/* Top Header Section */}
      <div className="flex justify-between items-start">
        {/* Main Heading */}
        <div className="space-y-1">
          <h2 className="text-3xl font-normal   text-gray-300">
            Assign work to team member
          </h2>

          {/* Heading 2 */}
          <div className="flex items-center gap-2 text-gray-500 mt-5">
            <p className="text-[12px] font-mono tracking-[0.3em] ">
              Create New Task
            </p>
          </div>
        </div>

        {/* logo near dialog right side top  */}
        <div className="p-3 text-gray-500 rounded-2xl"></div>
      </div>

      {/* ASSIGN USER SEARCH */}
      <div className="relative group border-white/10 border-b py-2">
        <label className="text-[12px] text-gray-800 font-bold  ">
          Assigned To
        </label>

        <input
          value={assignedSearch}
          onChange={(e) => {
            setAssignedSearch(e.target.value);
            setAssignedToUserId(null);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          placeholder="WHOM TO SEND TASK"
          className="w-full bg-transparent py-3 text-lg outline-none placeholder:text-white/10  font-bold text-white"
        />

        {/* SUGGESTION BOX */}
        {showSuggestions && assignedSearch.trim().length > 0 && (
          <div className="absolute left-0 top-full mt-2 w-full rounded-2xl border border-white/10 bg-[#000000] shadow-xl overflow-hidden z-50">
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
                  className="w-full text-left px-4 py-3 hover:bg-white/5 transition flex justify-between items-center"
                >
                  <div>
                    <p className="text-sm font-black ">{m.user.name}</p>
                    <p className="text-[10px] text-gray-400  tracking-widest">
                      {m.role}
                    </p>
                  </div>

                  <span className="text-xs font-mono text-gray-500 ">
                    Select
                  </span>
                </button>
              ))}
          </div>
        )}
      </div>

      {/* Priority  */}
      <div className="flex flex-row gap-2">
        {priorities.map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => setPriority(level)}
            className={`
              py-2 rounded-xl px-4 hover:cursor-pointer text-sm 
              ${
                priority === level
                  ? `${priorityStyle[level]} text-white`
                  : `bg-black border-[#2F3336] border text-gray-500 hover:bg-white/5`
              }
              `}
          >
            {level}
          </button>
        ))}
      </div>

      {/* Input Fields */}
      <div className="space-y-6">
        {/* TASK TITLE */}
        <div className="group border-b border-white/10 transition-all py-2">
          <label className="text-[10px] text-gray-500 font-bold  tracking-widest"></label>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="WHAT NEEDS TO BE DONE?"
            className="w-full bg-black py-3 text-xl outline-none placeholder:text-white/10  font-bold text-white"
          />
        </div>
      </div>

      {/* Text Area */}

      <div className="relative">
        <textarea
          value={description}
          onChange={(e) => Setdescription(e.target.value)}
          placeholder="Describe the task..."
          className="w-full bg-black border outline-none border-[#2F3336] rounded-xl p-3 text-white"
        />

        <button
          type="button"
          onClick={startListening}
          className={`absolute bottom-3 right-3 p-2 rounded-full transition
      ${isListening ? "bg-white text-black animate-pulse" : "bg-black hover:bg-white/5"}
    `}
        >
          <Mic />
        </button>
      </div>

      {/* DeadLine and expectedDate */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-gray-400 tracking-widest">DEADLINE</label>
          <input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <label className="text-gray-400 tracking-widest">EXPECTED DATE</label>
          <input
            type="number"
            value={expectedDate}
            onChange={(e) => setexpectedDate(Number(e.target.value))}
            placeholder="60 min"
          />
        </div>
      </div>

      {/* Proof required or not toggle */}

      <div className="space-y-1">
        <span className="text-sm text-gray-500 uppercase">Proof required</span>
        <button
          type="button"
          onClick={() => setProofRequired(!proofRequired)}
          className={`w-11 h-6 flex items-center rounded-full transition ${
            proofRequired ? "bg-blue-600" : "bg-gray-700"
          }`}
        >
          <div
            className={`h-5 w-5 bg-white rounded-full shadow-md transform transition ${
              proofRequired ? "translate-x-5" : "translate-x-1"
            }`}
          />
        </button>
      </div>

      {/* Global Button Usage */}
      <div className="pt-4">
        <Button
          className="w-full py-5 rounded-2xl text-lg"
          onClick={handleCreateTask}
          disabled={creating}
        >
          {creating ? "DEPLOYING..." : "Deploy Task "}
        </Button>
      </div>
    </div>
  );
}

export default ManagerCreateTask;
