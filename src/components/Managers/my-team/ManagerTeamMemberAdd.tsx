"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { useTeamMembers } from "../../../hook/useTeamMembers";
import { useAvailableTeamMembers } from "../../../hook/useAvailableTeamMembers";

type Props = {
  open: boolean;
  onClose: () => void;
  teamId: string;
  teamName?: string;
};

type Employee = {
  id: string;
  name: string;
  email: string;
  status: "Active" | "On Leave" | "Remote";
  avatarColor: string;
};

type Step = 1 | 2 | 3 | "success";

const AVATAR_COLORS = [
  "#B996FF",
  "#6DB2F8",
  "#73D29F",
  "#F0B85A",
  "#E87B7B",
  "#F8A96D",
  "#96D4F8",
  "#B9F896",
];

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getAvatarColor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++)
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getStatusStyle(status: string) {
  if (status === "Active" || status === "ACTIVE")
    return {
      bg: "rgba(115,210,159,0.10)",
      text: "#73D29F",
      dot: "#73D29F",
      label: "Active",
    };
  if (status === "Remote" || status === "REMOTE")
    return {
      bg: "rgba(109,178,248,0.10)",
      text: "#6DB2F8",
      dot: "#6DB2F8",
      label: "Remote",
    };
  return {
    bg: "rgba(240,184,90,0.10)",
    text: "#F0B85A",
    dot: "#F0B85A",
    label: "On Leave",
  };
}

const JOB_TITLE_OPTIONS = [
  "Frontend Engineer",
  "Backend Engineer",
  "Full Stack Engineer",
  "DevOps Engineer",
  "Product Designer",
  "UI Designer",
  "UX Designer",
  "QA Engineer",
  "AI Engineer",
  "Data Engineer",
  "Product Manager",
  "Project Manager",
  "Marketing Specialist",
  "HR Executive",
  "Finance Executive",
  "Operations Executive",
  "Customer Success",
  "Sales Executive",
  "Other...",
];

/* ── job title dropdown ── */
function JobTitleDropdown({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(
    () =>
      JOB_TITLE_OPTIONS.filter((o) =>
        o.toLowerCase().includes(query.toLowerCase()),
      ),
    [query],
  );

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  useEffect(() => {
    if (open) {
      setHighlighted(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const trimmedQuery = query.trim();
  const hasExactMatch = JOB_TITLE_OPTIONS.some(
    (o) => o.toLowerCase() === trimmedQuery.toLowerCase(),
  );
  const showCreate = trimmedQuery.length > 0 && !hasExactMatch;
  const totalRows = filtered.length + (showCreate ? 1 : 0);

  useEffect(() => {
    setHighlighted((h) => Math.min(h, Math.max(totalRows - 1, 0)));
  }, [totalRows]);

  function commitCreate() {
    if (!trimmedQuery) return;
    onChange(trimmedQuery);
    setOpen(false);
    setQuery("");
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlighted((h) => Math.min(h + 1, totalRows - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlighted((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (highlighted < filtered.length && filtered[highlighted]) {
        onChange(filtered[highlighted]);
        setOpen(false);
        setQuery("");
      } else if (showCreate) commitCreate();
    } else if (e.key === "Escape") {
      setOpen(false);
      setQuery("");
    }
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`w-full h-[42px] px-3.5 rounded-[10px] bg-[#252522] border flex items-center justify-between text-[13px] text-left transition-all duration-200 ${open ? "border-[#6DB2F8]" : "border-[#2E2E2B] hover:border-[#3A3A36]"}`}
      >
        <span
          className={value ? "text-[#F5F3EF] font-medium" : "text-[#66625D]"}
        >
          {value || "Select a job title"}
        </span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          className="flex-shrink-0 ml-2 transition-transform duration-200"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
        >
          <path
            d="M3.5 5.25L7 8.75L10.5 5.25"
            stroke="#66625D"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div
          style={{ animation: "dropdownOpen 0.18s cubic-bezier(0.16,1,0.3,1)" }}
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-[300] rounded-[12px] border border-[#2E2E2B] bg-[#1F1F1D] shadow-[0px_16px_40px_rgba(0,0,0,0.5)] overflow-hidden"
        >
          <div className="p-2 border-b border-[#2E2E2B]">
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search job titles..."
              className="w-full h-[32px] px-2.5 rounded-[8px] bg-[#252522] border border-transparent text-[12.5px] text-[#F5F3EF] placeholder:text-[#56524C] outline-none focus:border-[#6DB2F8] transition-colors"
            />
          </div>
          <div className="max-h-[200px] overflow-y-auto py-1">
            {filtered.length === 0 && (
              <p className="text-[12px] text-[#56524C] text-center py-5">
                No matching titles.
              </p>
            )}
            {filtered.map((opt, i) => (
              <button
                key={opt}
                type="button"
                onMouseEnter={() => setHighlighted(i)}
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                  setQuery("");
                }}
                className="w-full flex items-center justify-between gap-2 px-3 py-[9px] text-[12.5px] text-left transition-colors"
                style={{
                  background: i === highlighted ? "#2A2A27" : "transparent",
                  color: opt === value ? "#6DB2F8" : "#D5D1CB",
                }}
              >
                <span>{opt}</span>
                {opt === value && (
                  <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                    <path
                      d="M2.5 7.2L5.5 10.2L11.5 4"
                      stroke="#6DB2F8"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>
            ))}
            {showCreate && (
              <>
                {filtered.length > 0 && (
                  <div className="h-[1px] bg-[#2A2A27] my-1 mx-2" />
                )}
                <button
                  type="button"
                  onMouseEnter={() => setHighlighted(filtered.length)}
                  onClick={commitCreate}
                  className="w-full flex items-center gap-2 px-3 py-[9px] text-[12.5px] text-left transition-colors"
                  style={{
                    background:
                      highlighted === filtered.length
                        ? "#2A2A27"
                        : "transparent",
                    color: "#6DB2F8",
                  }}
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 14 14"
                    fill="none"
                    className="flex-shrink-0"
                  >
                    <path
                      d="M7 2.5V11.5M2.5 7H11.5"
                      stroke="#6DB2F8"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="truncate">
                    Create role{" "}
                    <span className="font-semibold">
                      &ldquo;{trimmedQuery}&rdquo;
                    </span>
                  </span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── summary row helper ── */
function SummaryRow({
  label,
  value,
  valueColor,
  highlight,
}: {
  label: string;
  value: string;
  valueColor?: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[12px] text-[#66625D] flex-shrink-0">{label}</span>
      <span
        className="text-[13px] font-medium text-right truncate"
        style={{ color: valueColor || (highlight ? "#6DB2F8" : "#D5D1CB") }}
      >
        {value}
      </span>
    </div>
  );
}

/* ── timeline row helper ── */
function TimelineRow({
  label,
  done,
  last,
}: {
  label: string;
  done?: boolean;
  last?: boolean;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <div className="flex flex-col items-center flex-shrink-0">
        <div
          className="w-[16px] h-[16px] rounded-full flex items-center justify-center"
          style={{
            background: done ? "rgba(115,210,159,0.12)" : "#252522",
            border: `1px solid ${done ? "rgba(115,210,159,0.35)" : "#2A2A27"}`,
          }}
        >
          {done && (
            <svg width="9" height="9" viewBox="0 0 14 14" fill="none">
              <path
                d="M2.5 7.2L5.5 10.2L11.5 4"
                stroke="#73D29F"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>
        {!last && (
          <div className="w-[1px] flex-1 min-h-[14px] bg-[#2A2A27] my-0.5" />
        )}
      </div>
      <p
        className="text-[12px] pb-3"
        style={{ color: done ? "#D5D1CB" : "#56524C" }}
      >
        {label}
      </p>
    </div>
  );
}

/* ── main component ── */
function ManagerTeamMemberAdd({ open, onClose, teamId, teamName }: Props) {
  const [step, setStep] = useState<Step>(1);
  const [direction, setDirection] = useState<"forward" | "backward">("forward");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Employee | null>(null);
  const [jobTitle, setJobTitle] = useState("");
  const [apiError, setApiError] = useState("");

  const panelRef = useRef<HTMLDivElement>(null);

  /* hooks */
  const { employees: rawEmployees, loading: empLoading } =
    useAvailableTeamMembers(teamId);
  const { addMember, loading: addLoading } = useTeamMembers(teamId);

  const resolvedTeamName = teamName || `Team #${teamId}`;

  /* map raw API employees to our Employee type */
  const employees: Employee[] = useMemo(
    () =>
      (rawEmployees || []).map((e: any) => ({
        id: e._id || e.id,
        name: e.name || "Unknown",
        email: e.email || "",
        status: e.status || "ctive",
        avatarColor: getAvatarColor(e._id || e.id || e.name),
      })),
    [rawEmployees],
  );

  /* close on outside click */
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node))
        onClose();
    }
    if (open) document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [open, onClose]);

  /* reset on close */
  useEffect(() => {
    if (!open) {
      const t = setTimeout(resetAll, 200);
      return () => clearTimeout(t);
    }
  }, [open]);

  function resetAll() {
    setStep(1);
    setQuery("");
    setSelected(null);
    setJobTitle("");
    setDirection("forward");
    setApiError("");
  }

  if (!open) return null;

  /* filter employees */
  const filtered = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(query.toLowerCase()) ||
      e.email.toLowerCase().includes(query.toLowerCase()),
  );

  function goTo(next: Step, dir: "forward" | "backward") {
    setDirection(dir);
    setStep(next);
  }

  function handleSelectEmployee(emp: Employee) {
    setSelected(emp);
    goTo(2, "forward");
  }

  async function handleAddMember() {
    if (!selected || !jobTitle) return;
    setApiError("");
    try {
      await addMember(selected.id, jobTitle);
      goTo("success", "forward");
    } catch {
      setApiError("Failed to add member. Please try again.");
    }
  }

  function handleAddAnother() {
    setStep(1);
    setQuery("");
    setSelected(null);
    setJobTitle("");
    setDirection("forward");
    setApiError("");
  }

  const slideClass =
    direction === "forward"
      ? "animate-[slideInRight_0.22s_ease-out]"
      : "animate-[slideInLeft_0.22s_ease-out]";

  return (
    <>
      <style>{`
        @keyframes slideInRight { from { opacity:0; transform:translateX(14px); } to { opacity:1; transform:translateX(0); } }
        @keyframes slideInLeft  { from { opacity:0; transform:translateX(-14px);} to { opacity:1; transform:translateX(0); } }
        @keyframes fadeScaleIn  { from { opacity:0; transform:scale(0.97) translateY(6px);} to { opacity:1; transform:scale(1) translateY(0); } }
        @keyframes dropdownOpen { from { opacity:0; transform:translateY(-4px) scale(0.98);} to { opacity:1; transform:translateY(0) scale(1); } }
        @keyframes checkPop     { 0%{ transform:scale(0.6); opacity:0; } 60%{ transform:scale(1.08); opacity:1; } 100%{ transform:scale(1); opacity:1; } }
        .mtma-scroll::-webkit-scrollbar { width:5px; }
        .mtma-scroll::-webkit-scrollbar-track { background:transparent; }
        .mtma-scroll::-webkit-scrollbar-thumb { background:#34342F; border-radius:8px; }
      `}</style>

      <div
        ref={panelRef}
        style={{ animation: "fadeScaleIn 0.18s ease-out" }}
        className="absolute top-[44px] right-0 z-[200] w-[460px] max-h-[640px] rounded-[20px] border border-[#34332F] bg-[#1B1B19] shadow-[0px_24px_60px_rgba(0,0,0,0.55)] flex flex-col overflow-hidden"
      >
        {/* header */}
        <div className="flex items-center justify-between px-5 h-[52px] border-b border-[#2A2A27] flex-shrink-0">
          <span
            className="text-[11px] font-semibold tracking-wide"
            style={{ color: step === "success" ? "#73D29F" : "#66625D" }}
          >
            {step === "success" ? "COMPLETE" : `STEP ${step} OF 3`}
          </span>
          <button
            onClick={onClose}
            className="w-[26px] h-[26px] rounded-[8px] flex items-center justify-center text-[#66625D] hover:bg-[#252522] hover:text-[#D5D1CB] transition-all duration-200"
          >
            ✕
          </button>
        </div>

        {/* progress bar */}
        {step !== "success" && (
          <div className="flex items-center gap-1.5 px-5 pt-4 flex-shrink-0">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-[3px] flex-1 rounded-full transition-colors duration-300"
                style={{
                  background: n <= (step as number) ? "#6DB2F8" : "#2A2A27",
                }}
              />
            ))}
          </div>
        )}

        {/* ── STEP 1 — select employee ── */}
        {step === 1 && (
          <div
            key="step1"
            className={`flex flex-col flex-1 min-h-0 ${slideClass}`}
          >
            <div className="px-5 pt-4 pb-3 flex-shrink-0">
              <h3 className="text-[15px] font-semibold text-[#F5F3EF] mb-1">
                Select Employee
              </h3>
              <p className="text-[12px] text-[#66625D] mb-3.5">
                Choose a person to add to this team.
              </p>
              <div className="relative">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 16 16"
                  fill="none"
                  className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                >
                  <circle
                    cx="7"
                    cy="7"
                    r="5"
                    stroke="#56524C"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M11 11L14 14"
                    stroke="#56524C"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                </svg>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name or email..."
                  className="w-full h-[40px] pl-9 pr-3 rounded-[10px] bg-[#232320] border border-[#2A2A27] text-[13px] text-[#F5F3EF] placeholder:text-[#56524C] outline-none focus:border-[#6DB2F8] focus:bg-[#252522] transition-all duration-200"
                />
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto px-3 pb-4 mtma-scroll">
              {empLoading && (
                <div className="flex flex-col gap-2 px-2 pt-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="h-[52px] rounded-[14px] bg-[#232320] animate-pulse"
                    />
                  ))}
                </div>
              )}

              {!empLoading && filtered.length === 0 && (
                <div className="flex flex-col items-center justify-center text-center py-14 px-6">
                  <div className="w-[40px] h-[40px] rounded-full bg-[#232320] border border-[#2A2A27] flex items-center justify-center mb-3">
                    <svg width="17" height="17" viewBox="0 0 16 16" fill="none">
                      <circle
                        cx="7"
                        cy="7"
                        r="5"
                        stroke="#56524C"
                        strokeWidth="1.4"
                      />
                      <path
                        d="M11 11L14 14"
                        stroke="#56524C"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <p className="text-[12.5px] font-medium text-[#8A847D] mb-1">
                    {query ? "No matches found" : "No available employees"}
                  </p>
                  <p className="text-[11.5px] text-[#56524C] max-w-[220px]">
                    {query
                      ? "Try a different name or email."
                      : "All employees may already be on this team."}
                  </p>
                </div>
              )}

              {!empLoading &&
                filtered.map((emp) => {
                  const s = getStatusStyle(emp.status);
                  const isSelected = selected?.id === emp.id;
                  return (
                    <button
                      key={emp.id}
                      onClick={() => handleSelectEmployee(emp)}
                      className="group w-full flex items-center gap-3 p-2.5 rounded-[14px] border transition-all duration-200 text-left mb-1"
                      style={{
                        background: isSelected ? "#21262C" : "transparent",
                        borderColor: isSelected
                          ? "rgba(109,178,248,0.35)"
                          : "transparent",
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected)
                          e.currentTarget.style.background = "#232320";
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected)
                          e.currentTarget.style.background = "transparent";
                      }}
                    >
                      <div
                        style={{
                          background: `${emp.avatarColor}1F`,
                          color: emp.avatarColor,
                          borderColor: `${emp.avatarColor}3D`,
                        }}
                        className="w-[36px] h-[36px] rounded-full border flex items-center justify-center text-[12px] font-bold flex-shrink-0"
                      >
                        {getInitials(emp.name)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-[13px] font-medium text-[#F5F3EF] truncate">
                            {emp.name}
                          </p>
                          <span
                            style={{ background: s.bg, color: s.text }}
                            className="px-1.5 py-0.5 rounded-full text-[9px] font-semibold flex-shrink-0 inline-flex items-center gap-1"
                          >
                            <span
                              className="w-[4px] h-[4px] rounded-full"
                              style={{ background: s.dot }}
                            />
                            {s.label}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#66625D] truncate mt-0.5">
                          {emp.email}
                        </p>
                      </div>
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        fill="none"
                        className="flex-shrink-0 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all duration-200"
                      >
                        <path
                          d="M5 3.5L8.5 7L5 10.5"
                          stroke="#6DB2F8"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  );
                })}
            </div>
          </div>
        )}

        {/* ── STEP 2 — job title ── */}
        {step === 2 && selected && (
          <div
            key="step2"
            className={`flex-1 overflow-y-auto px-5 py-5 mtma-scroll ${slideClass}`}
          >
            <h3 className="text-[15px] font-semibold text-[#F5F3EF] mb-1">
              Team Assignment
            </h3>
            <p className="text-[12px] text-[#66625D] mb-5">
              Set up how this person fits into the team.
            </p>

            <div className="flex items-center gap-3 rounded-[14px] border border-[#2A2A27] bg-[#202020] p-3 mb-6">
              <div
                style={{
                  background: `${selected.avatarColor}1F`,
                  color: selected.avatarColor,
                  borderColor: `${selected.avatarColor}3D`,
                }}
                className="w-[38px] h-[38px] rounded-full border flex items-center justify-center text-[12px] font-bold flex-shrink-0"
              >
                {getInitials(selected.name)}
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-[#F5F3EF] truncate">
                  {selected.name}
                </p>
                <p className="text-[11px] text-[#66625D] truncate">
                  {selected.email}
                </p>
              </div>
            </div>

            <label className="block text-[12px] font-medium text-[#D5D1CB] mb-2">
              Job Title <span className="text-[#F0B85A]">*</span>
            </label>
            <JobTitleDropdown value={jobTitle} onChange={setJobTitle} />
            <p className="text-[11px] text-[#56524C] mt-2 leading-relaxed">
              This title represents the employee&apos;s responsibility inside
              this team.
            </p>

            <div className="flex items-center gap-2 mt-7">
              <button
                onClick={() => goTo(1, "backward")}
                className="flex-1 h-[40px] rounded-[12px] border border-[#2A2A27] text-[13px] font-medium text-[#8A847D] hover:bg-[#232320] hover:text-[#D5D1CB] hover:border-[#34342F] transition-all duration-200"
              >
                Back
              </button>
              <button
                onClick={() => goTo(3, "forward")}
                disabled={!jobTitle}
                className="flex-1 h-[40px] rounded-[12px] text-[13px] font-semibold transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: "#6DB2F8", color: "#10120F" }}
                onMouseEnter={(e) => {
                  if (jobTitle) e.currentTarget.style.background = "#82BDFA";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "#6DB2F8";
                }}
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 3 — confirmation ── */}
        {step === 3 && selected && (
          <div
            key="step3"
            className={`flex-1 overflow-y-auto px-5 py-5 mtma-scroll ${slideClass}`}
          >
            <h3 className="text-[15px] font-semibold text-[#F5F3EF] mb-1">
              Confirm Addition
            </h3>
            <p className="text-[12px] text-[#66625D] mb-5">
              Review the details before this person joins the team.
            </p>

            <div className="rounded-[16px] border border-[#2A2A27] bg-[#202020] p-4 mb-4">
              <div className="flex items-center gap-3 mb-4">
                <div
                  style={{
                    background: `${selected.avatarColor}1F`,
                    color: selected.avatarColor,
                    borderColor: `${selected.avatarColor}3D`,
                  }}
                  className="w-[44px] h-[44px] rounded-full border flex items-center justify-center text-[14px] font-bold flex-shrink-0"
                >
                  {getInitials(selected.name)}
                </div>
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-[#F5F3EF] truncate">
                    {selected.name}
                  </p>
                  <p className="text-[12px] text-[#66625D] truncate">
                    {selected.email}
                  </p>
                </div>
              </div>
              <div className="h-[1px] bg-[#2A2A27] mb-4" />
              <div className="flex flex-col gap-3">
                <SummaryRow label="Job Title" value={jobTitle} highlight />
                <SummaryRow label="Joining Team" value={resolvedTeamName} />
                <SummaryRow
                  label="Status"
                  value={getStatusStyle(selected.status).label}
                  valueColor={getStatusStyle(selected.status).text}
                />
              </div>
            </div>

            <div className="rounded-[16px] border border-[#2A2A27] bg-[#1F1F1D] p-4 mb-5">
              <p className="text-[10px] uppercase tracking-[0.06em] text-[#56524C] font-semibold mb-3">
                Progress
              </p>
              <TimelineRow label="Employee selected" done />
              <TimelineRow label="Job title assigned" done />
              <TimelineRow label="Ready to join team" done last />
            </div>

            {apiError && (
              <p className="text-[12px] text-[#E87B7B] mb-3">{apiError}</p>
            )}

            <div className="flex items-center gap-2">
              <button
                onClick={() => goTo(2, "backward")}
                className="flex-1 h-[40px] rounded-[12px] border border-[#2A2A27] text-[13px] font-medium text-[#8A847D] hover:bg-[#232320] hover:text-[#D5D1CB] hover:border-[#34342F] transition-all duration-200"
              >
                Back
              </button>
              <button
                onClick={handleAddMember}
                disabled={addLoading}
                className="flex-1 h-[40px] rounded-[12px] text-[13px] font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: "#73D29F", color: "#0F1A14" }}
                onMouseEnter={(e) => {
                  if (!addLoading) e.currentTarget.style.background = "#85DBB0";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "#73D29F";
                }}
              >
                {addLoading ? "Adding..." : "Add Member"}
              </button>
            </div>
          </div>
        )}

        {/* ── SUCCESS ── */}
        {step === "success" && selected && (
          <div
            key="success"
            style={{ animation: "fadeScaleIn 0.25s ease-out" }}
            className="flex-1 overflow-y-auto px-5 py-6 mtma-scroll flex flex-col items-center text-center"
          >
            <div
              style={{
                animation: "checkPop 0.4s cubic-bezier(0.34,1.56,0.64,1)",
              }}
              className="w-[56px] h-[56px] rounded-full bg-[rgba(115,210,159,0.10)] border border-[rgba(115,210,159,0.25)] flex items-center justify-center mb-4"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 12.5L9.5 17L19 7"
                  stroke="#73D29F"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <h3 className="text-[16px] font-semibold text-[#F5F3EF] mb-1">
              Member Added Successfully
            </h3>
            <p className="text-[12px] text-[#66625D] mb-5 max-w-[280px]">
              <span className="text-[#D5D1CB] font-medium">
                {selected.name}
              </span>{" "}
              is now part of {resolvedTeamName}.
            </p>

            <div className="w-full rounded-[14px] border border-[#2A2A27] bg-[#202020] p-4 flex items-center gap-3 mb-5">
              <div
                style={{
                  background: `${selected.avatarColor}1F`,
                  color: selected.avatarColor,
                  borderColor: `${selected.avatarColor}3D`,
                }}
                className="w-[38px] h-[38px] rounded-full border flex items-center justify-center text-[12px] font-bold flex-shrink-0"
              >
                {getInitials(selected.name)}
              </div>
              <div className="text-left min-w-0">
                <p className="text-[13px] font-medium text-[#F5F3EF] truncate">
                  {selected.name}
                </p>
                <p className="text-[11px] text-[#66625D] truncate">
                  {jobTitle} · {resolvedTeamName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full">
              <button
                onClick={handleAddAnother}
                className="flex-1 h-[40px] rounded-[12px] border border-[#2A2A27] text-[13px] font-medium text-[#D5D1CB] hover:bg-[#232320] hover:border-[#34342F] transition-all duration-200"
              >
                Add Another
              </button>
              <button
                onClick={onClose}
                className="flex-1 h-[40px] rounded-[12px] border border-[#2A2A27] bg-[#252522] text-[13px] font-semibold text-[#D5D1CB] hover:bg-[#2A2A27] transition-all duration-200"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default ManagerTeamMemberAdd;
