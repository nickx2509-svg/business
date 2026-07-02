"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  X,
  Users,
  Search,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  UserCheck,
  Plus,
  AlertCircle,
} from "lucide-react";
import { useTeams } from "../../../hook/useTeam";

type Props = {
  open: boolean;
  onClose: () => void;
};

type Step = 1 | 2 | 3;

function getInitials(name: string) {
  if (!name) return "--";
  return name
    .trim()
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

const AVATAR_COLORS = [
  "#6DB2F8",
  "#B996FF",
  "#73D29F",
  "#F0B85A",
  "#E87878",
  "#6DD2D2",
  "#D9B26C",
];
function avatarColor(name: string) {
  let n = 0;
  for (let i = 0; i < name.length; i++) n += name.charCodeAt(i);
  return AVATAR_COLORS[n % AVATAR_COLORS.length];
}

const DEPT_ICONS: Record<string, { icon: string; color: string }> = {
  engineering: { icon: "⚙", color: "#6DB2F8" },
  design: { icon: "✦", color: "#B996FF" },
  marketing: { icon: "◈", color: "#F0B85A" },
  operations: { icon: "⬡", color: "#73D29F" },
  finance: { icon: "◇", color: "#E8B478" },
  hr: { icon: "❖", color: "#E87878" },
  product: { icon: "◉", color: "#6DB2F8" },
  legal: { icon: "◆", color: "#B89B72" },
  sales: { icon: "▲", color: "#73D29F" },
};
function getDeptMeta(name: string) {
  const key = name?.toLowerCase().split(" ")[0] ?? "";
  return DEPT_ICONS[key] ?? { icon: "◈", color: "#8A847D" };
}

/* ── Label ── */
function Label({ text, optional }: { text: string; optional?: boolean }) {
  return (
    <div className="flex items-center gap-2 mb-1.5">
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#4E4A46]">
        {text}
      </p>
      {optional && (
        <span className="text-[9.5px] text-[#3A3835] bg-[#1C1C1A] border border-[#242220] px-1.5 py-0.5 rounded-[4px]">
          optional
        </span>
      )}
    </div>
  );
}

/* ── Step indicator — left-aligned ── */
function StepIndicator({ step }: { step: Step }) {
  const labels = ["Team Info", "Department", "Members"];
  return (
    <div className="flex items-center gap-0">
      {([1, 2, 3] as Step[]).map((s, i) => (
        <div key={s} className="flex items-center">
          <div className="flex items-center gap-1.5">
            <div
              className="rounded-full transition-all duration-[220ms]"
              style={{
                width: s === step ? 18 : 5,
                height: 5,
                background:
                  s === step
                    ? "rgba(109,178,248,0.45)"
                    : s < step
                      ? "rgba(109,178,248,0.20)"
                      : "#2A2825",
              }}
            />
            {s === step && (
              <span className="text-[10px] font-medium text-[#5A7A94]">
                {labels[s - 1]}
              </span>
            )}
          </div>
          {i < 2 && (
            <div
              className="w-5 h-[1px] mx-1.5 rounded-full transition-colors duration-[220ms]"
              style={{
                background: s < step ? "rgba(109,178,248,0.18)" : "#222020",
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

/* ── Department dropdown (real data) ── */
function DeptDropdown({
  departments,
  value,
  onChange,
  loading,
}: {
  departments: any[];
  value: any;
  onChange: (d: any) => void;
  loading: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function h(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    }
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 10);
  }, [open]);

  const filtered = useMemo(
    () =>
      departments.filter((d) =>
        d.name?.toLowerCase().includes(query.toLowerCase()),
      ),
    [departments, query],
  );

  const meta = value ? getDeptMeta(value.name) : null;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full h-[40px] px-3 rounded-[10px] bg-[#1C1C1A] border flex items-center justify-between text-[12.5px] transition-all duration-[180ms]"
        style={{ borderColor: open ? "#343230" : "#242220" }}
      >
        {value && meta ? (
          <div className="flex items-center gap-2">
            <span
              className="w-[20px] h-[20px] rounded-[5px] flex items-center justify-center text-[10px] flex-shrink-0"
              style={{
                background: `${meta.color}15`,
                color: meta.color,
                border: `1px solid ${meta.color}28`,
              }}
            >
              {meta.icon}
            </span>
            <span className="text-[12.5px] font-medium text-[#C8C3BC]">
              {value.name}
            </span>
          </div>
        ) : (
          <span className="text-[12.5px] text-[#38352F]">
            {loading ? "Loading…" : "Select a department"}
          </span>
        )}
        <ChevronDown
          size={12}
          className="text-[#46433F] transition-transform duration-[180ms]"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0)" }}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+5px)] z-50 rounded-[11px] border border-[#242220] bg-[#181816] shadow-[0px_8px_24px_rgba(0,0,0,0.50)] overflow-hidden">
          <div className="p-1.5 border-b border-[#1E1E1C]">
            <div className="relative">
              <Search
                size={11}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#38352F] pointer-events-none"
              />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search departments…"
                className="w-full h-[30px] pl-7 pr-2.5 rounded-[7px] bg-[#1E1E1C] border border-transparent text-[12px] text-[#D8D4CE] placeholder:text-[#38352F] outline-none focus:border-[#2C2A28] transition-colors duration-[150ms]"
              />
            </div>
          </div>
          {/* scrollable list — only this scrolls */}
          <div
            className="max-h-[200px] overflow-y-auto py-1"
            style={{
              scrollbarWidth: "thin",
              scrollbarColor: "#242220 transparent",
            }}
          >
            {loading && (
              <div className="flex justify-center py-5">
                <span
                  className="w-[14px] h-[14px] rounded-full border-2 border-[#242220]"
                  style={{
                    borderTopColor: "rgba(109,178,248,0.40)",
                    animation: "spin 0.65s linear infinite",
                  }}
                />
              </div>
            )}
            {!loading && filtered.length === 0 && (
              <p className="text-[11.5px] text-[#38352F] text-center py-4">
                No departments found.
              </p>
            )}
            {!loading &&
              filtered.map((d) => {
                const dm = getDeptMeta(d.name);
                const sel = value?._id === d._id;
                return (
                  <button
                    key={d._id}
                    type="button"
                    onClick={() => {
                      onChange(sel ? null : d);
                      setOpen(false);
                      setQuery("");
                    }}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 text-[12px] text-left transition-colors duration-[110ms]"
                    style={{ background: sel ? "#1E1E1C" : "transparent" }}
                    onMouseEnter={(e) => {
                      if (!sel) e.currentTarget.style.background = "#1C1C1A";
                    }}
                    onMouseLeave={(e) => {
                      if (!sel)
                        e.currentTarget.style.background = "transparent";
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-[20px] h-[20px] rounded-[5px] flex items-center justify-center text-[10px]"
                        style={{
                          background: `${dm.color}15`,
                          color: dm.color,
                          border: `1px solid ${dm.color}25`,
                        }}
                      >
                        {dm.icon}
                      </span>
                      <span style={{ color: sel ? "#C8C3BC" : "#8A847D" }}>
                        {d.name}
                      </span>
                    </div>
                    {sel && (
                      <Check
                        size={10}
                        className="opacity-50"
                        style={{ color: "rgba(109,178,248,0.7)" }}
                      />
                    )}
                  </button>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Member selector (real employees) ── */
function MemberSelector({
  employees,
  selected,
  onToggle,
  loading,
}: {
  employees: any[];
  selected: string[];
  onToggle: (id: string) => void;
  loading: boolean;
}) {
  console.log("MemberSelector", employees);
  const [query, setQuery] = useState("");

  const filtered = useMemo(
    () =>
      employees.filter(
        (e) =>
          e.name?.toLowerCase().includes(query.toLowerCase()) ||
          e.email?.toLowerCase().includes(query.toLowerCase()) ||
          e.role?.toLowerCase().includes(query.toLowerCase()),
      ),
    [employees, query],
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <Search
          size={11}
          className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#38352F] pointer-events-none"
        />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search employees…"
          className="w-full h-[36px] pl-7 pr-3 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12px] text-[#D8D4CE] placeholder:text-[#38352F] outline-none focus:border-[#2E2C29] transition-colors duration-[160ms]"
        />
      </div>

      {selected.length > 0 && (
        <div
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[7px]"
          style={{
            background: "rgba(109,178,248,0.04)",
            border: "1px solid rgba(109,178,248,0.10)",
          }}
        >
          <Users size={10} style={{ color: "rgba(109,178,248,0.50)" }} />
          <p
            className="text-[10.5px]"
            style={{ color: "rgba(109,178,248,0.50)" }}
          >
            <span
              className="font-semibold"
              style={{ color: "rgba(109,178,248,0.65)" }}
            >
              {selected.length}
            </span>{" "}
            member{selected.length !== 1 ? "s" : ""} selected
          </p>
        </div>
      )}

      {/* scrollable employee list only */}
      <div
        className="flex flex-col gap-1 max-h-[220px] overflow-y-auto"
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "#242220 transparent",
        }}
      >
        {loading && (
          <div className="flex justify-center py-6">
            <span
              className="w-[14px] h-[14px] rounded-full border-2 border-[#242220]"
              style={{
                borderTopColor: "rgba(109,178,248,0.40)",
                animation: "spin 0.65s linear infinite",
              }}
            />
          </div>
        )}
        {!loading && filtered.length === 0 && (
          <p className="text-[11.5px] text-[#38352F] text-center py-5">
            No employees found.
          </p>
        )}
        {!loading &&
          filtered.map((emp) => {
            const isSel = selected.includes(emp._id);
            const ac = avatarColor(emp.name ?? "");
            return (
              <button
                key={emp._id}
                type="button"
                onClick={() => onToggle(emp._id)}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[9px] text-left transition-all duration-[140ms]"
                style={{
                  background: isSel
                    ? "rgba(109,178,248,0.055)"
                    : "rgba(255,255,255,0.012)",
                  border: `1px solid ${isSel ? "rgba(109,178,248,0.14)" : "rgba(255,255,255,0.028)"}`,
                }}
                onMouseEnter={(e) => {
                  if (!isSel)
                    e.currentTarget.style.background =
                      "rgba(255,255,255,0.018)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = isSel
                    ? "rgba(109,178,248,0.055)"
                    : "rgba(255,255,255,0.012)";
                }}
              >
                <div
                  className="w-[28px] h-[28px] rounded-full flex items-center justify-center text-[9.5px] font-bold flex-shrink-0"
                  style={{
                    background: `${ac}15`,
                    border: `1px solid ${ac}28`,
                    color: `${ac}CC`,
                  }}
                >
                  {getInitials(emp.name ?? "")}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] font-medium text-[#C0BBB4] truncate">
                    {emp.name}
                  </p>
                  <p className="text-[10px] text-[#46433F] truncate">
                    {emp.role ?? emp.email}
                  </p>
                </div>
                <div
                  className="w-[18px] h-[18px] rounded-full flex items-center justify-center flex-shrink-0"
                  style={{
                    background: isSel
                      ? "rgba(109,178,248,0.12)"
                      : "rgba(255,255,255,0.035)",
                    border: `1px solid ${isSel ? "rgba(109,178,248,0.25)" : "rgba(255,255,255,0.055)"}`,
                  }}
                >
                  {isSel ? (
                    <Check
                      size={9}
                      style={{ color: "rgba(109,178,248,0.70)" }}
                    />
                  ) : (
                    <Plus size={9} className="text-[#38352F]" />
                  )}
                </div>
              </button>
            );
          })}
      </div>
    </div>
  );
}

/* ── Main component ── */
function CreateTeamPanel({ open, onClose }: Props) {
  const [step, setStep] = useState<Step>(1);
  const [dir, setDir] = useState<1 | -1>(1);

  const [teamName, setTeamName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedDept, setSelectedDept] = useState<any>(null);
  const [members, setMembers] = useState<string[]>([]);
  const [fieldError, setFieldError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const {
    departments,
    department,
    employees,
    managers,
    role,
    companyUsesDepartments,
    loading,
    createTeam,
  } = useTeams();
  console.log("PANEL employees:", employees);
  /* for MANAGER: single dept auto-locked */
  const isManagerMode = role === "MANAGER";

  const panelRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && step === 1) setTimeout(() => nameRef.current?.focus(), 120);
  }, [open, step]);

  useEffect(() => {
    function h(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node))
        onClose();
    }
    if (open) document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open, onClose]);

  useEffect(() => {
    function h(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);

  /* auto-select dept for manager */
  useEffect(() => {
    if (isManagerMode && department) setSelectedDept(department);
  }, [isManagerMode, department]);

  function handleClose() {
    onClose();
    setTimeout(() => {
      setStep(1);
      setDir(1);
      setTeamName("");
      setDescription("");
      setSelectedDept(null);
      setMembers([]);
      setFieldError("");
      setSubmitError("");
      setSubmitting(false);
    }, 200);
  }

  function goTo(next: Step) {
    setDir(next > step ? 1 : -1);
    setFieldError("");
    setStep(next);
  }

  function v1() {
    if (!teamName.trim()) return "Team name is required.";
    return "";
  }
  function v2() {
    if (companyUsesDepartments && !selectedDept) {
      return "Please select a department.";
    }

    return "";
  }

  function toggleMember(id: string) {
    setMembers((p) =>
      p.includes(id) ? p.filter((m) => m !== id) : [...p, id],
    );
  }

  async function handleCreate() {
    setSubmitError("");
    setSubmitting(true);
    try {
      await createTeam({
        name: teamName.trim(),

        description: description.trim() || undefined,

        departmentId: selectedDept?._id,

        managerId: role === "ADMIN" ? selectedManager?._id : undefined,

        memberIds: members,
      });
      handleClose();
    } catch (err: any) {
      setSubmitError(err?.response?.data?.error || "Failed to create team.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) return null;

  const deptMeta = selectedDept ? getDeptMeta(selectedDept.name) : null;

  return (
    <>
      <style>{`
        @keyframes panelIn {
          from { opacity:0; transform:translateY(-5px) scale(0.988); }
          to   { opacity:1; transform:translateY(0) scale(1); }
        }
        @keyframes slideR {
          from { opacity:0; transform:translateX(14px); }
          to   { opacity:1; transform:translateX(0); }
        }
        @keyframes slideL {
          from { opacity:0; transform:translateX(-14px); }
          to   { opacity:1; transform:translateX(0); }
        }
        @keyframes spin { to { transform:rotate(360deg); } }
        .ctp-s::-webkit-scrollbar { width:3px; }
        .ctp-s::-webkit-scrollbar-track { background:transparent; }
        .ctp-s::-webkit-scrollbar-thumb { background:#242220; border-radius:4px; }
      `}</style>

      <div
        ref={panelRef}
        style={{ animation: "panelIn 0.17s ease-out" }}
        className="
          absolute top-[46px] right-0 z-[200]
          w-[420px]
          max-h-[calc(100vh-120px)]
          rounded-[15px]
          border border-[#242220]
          bg-[#181816]
          shadow-[0px_12px_36px_rgba(0,0,0,0.52)]
          flex flex-col
          overflow-hidden
        "
      >
        {/* ── HEADER ── */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#1E1E1C] flex-shrink-0">
          {/* LEFT: step indicator */}
          <div className="flex flex-col gap-1">
            <StepIndicator step={step} />
            <p className="text-[11.5px] font-medium text-[#3A3835]">
              Step {step} of 3
            </p>
          </div>

          {/* RIGHT: icon + close */}
          <div className="flex items-center gap-2">
            <div className="w-[28px] h-[28px] rounded-[8px] bg-[#1C1C1A] border border-[#242220] flex items-center justify-center">
              <Users size={13} className="text-[#46433F]" />
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="w-[26px] h-[26px] rounded-[7px] flex items-center justify-center text-[#38352F] bg-[#1C1C1A] border border-[#242220] hover:text-[#B0ABa4] hover:border-[#2C2A28] transition-all duration-[160ms]"
            >
              <X size={12} />
            </button>
          </div>
        </div>

        {/* ── SCROLLABLE BODY ── */}
        <div className="flex-1 min-h-0 overflow-y-auto ctp-s px-4 py-4">
          {/* ══ STEP 1 ══ */}
          {step === 1 && (
            <div
              key="s1"
              style={{
                animation: `${dir === 1 ? "slideR" : "slideL"} 0.17s ease-out`,
              }}
              className="flex flex-col gap-3"
            >
              {/* name */}
              <div>
                <Label text="Team Name" />
                <input
                  ref={nameRef}
                  value={teamName}
                  onChange={(e) => {
                    setTeamName(e.target.value);
                    setFieldError("");
                  }}
                  placeholder="e.g. Platform Engineering"
                  className="w-full h-[40px] px-3 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12.5px] text-[#D8D4CE] placeholder:text-[#2E2C2A] outline-none focus:border-[#343230] transition-colors duration-[160ms]"
                />
              </div>

              {/* description */}
              <div>
                <Label text="Description" optional />
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What does this team own or focus on?"
                  rows={3}
                  className="w-full px-3 py-2.5 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12.5px] text-[#D8D4CE] placeholder:text-[#2E2C2A] resize-none outline-none focus:border-[#343230] transition-colors duration-[160ms] leading-relaxed"
                />
              </div>

              {/* you are head — flat strip */}
              <div
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-[9px]"
                style={{ background: "#1C1C1A", border: "1px solid #242220" }}
              >
                <div
                  className="w-[26px] h-[26px] rounded-full flex items-center justify-center text-[9.5px] font-bold flex-shrink-0"
                  style={{
                    background: "rgba(109,178,248,0.10)",
                    border: "1px solid rgba(109,178,248,0.18)",
                    color: "rgba(109,178,248,0.60)",
                  }}
                >
                  NP
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-[#5A7A90] truncate">
                    {role === "ADMIN"
                      ? "Select the team head."
                      : "You will be the team head."}
                  </p>
                </div>
                <UserCheck
                  size={12}
                  style={{ color: "rgba(109,178,248,0.35)", flexShrink: 0 }}
                />
              </div>

              {fieldError && (
                <p className="text-[11px] text-[#A07060] px-0.5">
                  {fieldError}
                </p>
              )}

              <button
                type="button"
                onClick={() => {
                  const e = v1();
                  if (e) {
                    setFieldError(e);
                    return;
                  }
                  goTo(2);
                }}
                className="w-full h-[38px] rounded-[10px] text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-all duration-[160ms]"
                style={{
                  background: "rgba(109,178,248,0.08)",
                  color: "rgba(109,178,248,0.60)",
                  border: "1px solid rgba(109,178,248,0.16)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(109,178,248,0.12)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(109,178,248,0.08)";
                }}
              >
                Continue <ChevronRight size={12} />
              </button>
            </div>
          )}

          {/* ══ STEP 2 ══ */}
          {step === 2 && (
            <div
              key="s2"
              style={{
                animation: `${dir === 1 ? "slideR" : "slideL"} 0.17s ease-out`,
              }}
              className="flex flex-col gap-3"
            >
              {/* mini team chip */}
              <div
                className="flex items-center gap-2 px-2.5 py-2 rounded-[8px]"
                style={{ background: "#1C1C1A", border: "1px solid #242220" }}
              >
                <Users size={11} className="text-[#46433F] flex-shrink-0" />
                <p className="text-[12px] text-[#8A847D] truncate">
                  {teamName}
                </p>
              </div>

              {companyUsesDepartments && (
                <div>
                  <Label text="Department" />

                  {isManagerMode ? (
                    /* manager: dept is locked */
                    <div
                      className="flex items-center gap-2.5 h-[40px] px-3 rounded-[10px]"
                      style={{
                        background: "#1C1C1A",
                        border: "1px solid #242220",
                      }}
                    >
                      {deptMeta && (
                        <span
                          className="w-[20px] h-[20px] rounded-[5px] flex items-center justify-center text-[10px]"
                          style={{
                            background: `${deptMeta.color}15`,
                            color: deptMeta.color,
                            border: `1px solid ${deptMeta.color}25`,
                          }}
                        >
                          {deptMeta.icon}
                        </span>
                      )}
                      <span className="text-[12.5px] text-[#C8C3BC] font-medium">
                        {selectedDept?.name}
                      </span>
                      <span className="ml-auto text-[10px] text-[#46433F]">
                        auto-assigned
                      </span>
                    </div>
                  ) : (
                    <DeptDropdown
                      departments={departments}
                      value={selectedDept}
                      onChange={setSelectedDept}
                      loading={loading}
                    />
                  )}
                  <p className="text-[10.5px] text-[#38352F] mt-1.5">
                    This team will operate under the selected department.
                  </p>
                </div>
              )}

              {fieldError && (
                <p className="text-[11px] text-[#A07060] px-0.5">
                  {fieldError}
                </p>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => goTo(1)}
                  className="flex-1 h-[38px] rounded-[10px] text-[12px] font-medium flex items-center justify-center gap-1.5 border border-[#242220] text-[#5A5650] hover:bg-[#1C1C1A] hover:text-[#B0ABA4] hover:border-[#2C2A28] transition-all duration-[160ms]"
                >
                  <ChevronLeft size={12} /> Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const e = v2();
                    if (e) {
                      setFieldError(e);
                      return;
                    }
                    goTo(3);
                  }}
                  className="flex-1 h-[38px] rounded-[10px] text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-all duration-[160ms]"
                  style={{
                    background: "rgba(109,178,248,0.08)",
                    color: "rgba(109,178,248,0.60)",
                    border: "1px solid rgba(109,178,248,0.16)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(109,178,248,0.12)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(109,178,248,0.08)";
                  }}
                >
                  Continue <ChevronRight size={12} />
                </button>
              </div>
            </div>
          )}

          {/* ══ STEP 3 ══ */}
          {step === 3 && (
            <div
              key="s3"
              style={{
                animation: `${dir === 1 ? "slideR" : "slideL"} 0.17s ease-out`,
              }}
              className="flex flex-col gap-3"
            >
              {/* breadcrumb chips */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <div
                  className="flex items-center gap-1.5 px-2 py-1 rounded-[7px] text-[10.5px]"
                  style={{
                    background: "#1C1C1A",
                    border: "1px solid #242220",
                    color: "#7A7570",
                  }}
                >
                  <Users size={9} className="text-[#46433F]" /> {teamName}
                </div>
                {selectedDept && deptMeta && (
                  <div
                    className="flex items-center gap-1.5 px-2 py-1 rounded-[7px] text-[10.5px]"
                    style={{
                      background: `${deptMeta.color}0C`,
                      border: `1px solid ${deptMeta.color}20`,
                      color: `${deptMeta.color}BB`,
                    }}
                  >
                    <span>{deptMeta.icon}</span> {selectedDept.name}
                  </div>
                )}
              </div>

              <div>
                <Label text="Add Members" optional />
                <MemberSelector
                  employees={employees}
                  selected={members}
                  onToggle={toggleMember}
                  loading={loading}
                />
              </div>

              {submitError && (
                <div
                  className="flex items-center gap-2 px-2.5 py-2 rounded-[8px]"
                  style={{
                    background: "rgba(180,80,80,0.07)",
                    border: "1px solid rgba(180,80,80,0.16)",
                  }}
                >
                  <AlertCircle
                    size={12}
                    className="text-[#A06060] flex-shrink-0"
                  />
                  <p className="text-[11px] text-[#A06060]">{submitError}</p>
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => goTo(2)}
                  disabled={submitting}
                  className="flex-1 h-[38px] rounded-[10px] text-[12px] font-medium flex items-center justify-center gap-1.5 border border-[#242220] text-[#5A5650] hover:bg-[#1C1C1A] hover:text-[#B0ABA4] hover:border-[#2C2A28] transition-all duration-[160ms] disabled:opacity-40"
                >
                  <ChevronLeft size={12} /> Back
                </button>
                <button
                  type="button"
                  onClick={handleCreate}
                  disabled={submitting}
                  className="flex-1 h-[38px] rounded-[10px] text-[12px] font-semibold flex items-center justify-center gap-2 transition-all duration-[160ms] disabled:opacity-45"
                  style={{
                    background: "rgba(184,155,114,0.10)",
                    color: "rgba(184,155,114,0.70)",
                    border: "1px solid rgba(184,155,114,0.20)",
                  }}
                  onMouseEnter={(e) => {
                    if (!submitting)
                      e.currentTarget.style.background =
                        "rgba(184,155,114,0.15)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(184,155,114,0.10)";
                  }}
                >
                  {submitting ? (
                    <>
                      <span
                        className="w-[11px] h-[11px] rounded-full border-2 border-[#B89B7228]"
                        style={{
                          borderTopColor: "rgba(184,155,114,0.55)",
                          animation: "spin 0.65s linear infinite",
                        }}
                      />
                      Creating…
                    </>
                  ) : (
                    <>
                      <Plus size={12} /> Create Team
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default CreateTeamPanel;
