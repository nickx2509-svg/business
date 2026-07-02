"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  X,
  FolderKanban,
  ChevronLeft,
  ChevronRight,
  Search,
  Check,
  ChevronDown,
  Calendar,
  AlertCircle,
  CheckCircle2,
  XCircle,
  User,
  Building2,
  Users,
  Flag,
  Plus,
} from "lucide-react";
import { useCreateProject } from "../../../hook/projects/useCreateProject";
import { useProjectApproval } from "../../../hook/projects/useProjectApproval";

type Props = {
  open: boolean;
  onClose: () => void;
};

type Step = 1 | 2 | 3 | 4;
type Tab = "CREATE" | "REQUESTS";
type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

/* ── Dummy data ── */
const DUMMY_HEADS = [
  { id: "h1", name: "Sara Khan", title: "Engineering Lead", color: "#E87878" },
  {
    id: "h2",
    name: "Riya Sharma",
    title: "Product Designer",
    color: "#B996FF",
  },
  { id: "h3", name: "Ahmed Khan", title: "Backend Engineer", color: "#6DB2F8" },
  { id: "h4", name: "James Park", title: "Growth Marketer", color: "#F0B85A" },
  {
    id: "h5",
    name: "Meera Iyer",
    title: "Operations Analyst",
    color: "#6DD2D2",
  },
  { id: "h6", name: "David Wong", title: "DevOps Engineer", color: "#73D29F" },
  {
    id: "h7",
    name: "Layla Hassan",
    title: "Content Strategist",
    color: "#F0B85A",
  },
  {
    id: "h8",
    name: "Carlos Reyes",
    title: "Motion Designer",
    color: "#E87878",
  },
];

const DUMMY_DEPARTMENTS = [
  { id: "d1", name: "Engineering", icon: "⚙", color: "#6DB2F8" },
  { id: "d2", name: "Design", icon: "✦", color: "#B996FF" },
  { id: "d3", name: "Marketing", icon: "◈", color: "#F0B85A" },
  { id: "d4", name: "Operations", icon: "⬡", color: "#73D29F" },
  { id: "d5", name: "Finance", icon: "◇", color: "#E8B478" },
  { id: "d6", name: "HR", icon: "❖", color: "#E87878" },
  { id: "d7", name: "Product", icon: "◉", color: "#6DB2F8" },
  { id: "d8", name: "Legal", icon: "◆", color: "#B89B72" },
  { id: "d9", name: "Sales", icon: "▲", color: "#73D29F" },
];

const DUMMY_TEAMS = [
  { id: "t1", name: "Platform Team", dept: "Engineering" },
  { id: "t2", name: "Mobile Team", dept: "Engineering" },
  { id: "t3", name: "Design Systems", dept: "Design" },
  { id: "t4", name: "Growth Team", dept: "Marketing" },
  { id: "t5", name: "DevOps Team", dept: "Engineering" },
  { id: "t6", name: "Analytics Team", dept: "Operations" },
  { id: "t7", name: "Brand Team", dept: "Marketing" },
  { id: "t8", name: "Product Core", dept: "Product" },
  { id: "t9", name: "Revenue Team", dept: "Sales" },
  { id: "t10", name: "Compliance Team", dept: "Legal" },
];

const PRIORITY_CONFIG: Record<
  Priority,
  { label: string; color: string; bg: string; border: string }
> = {
  LOW: {
    label: "Low",
    color: "#73D29F",
    bg: "rgba(115,210,159,0.08)",
    border: "rgba(115,210,159,0.18)",
  },
  MEDIUM: {
    label: "Medium",
    color: "#F0B85A",
    bg: "rgba(240,184,90,0.08)",
    border: "rgba(240,184,90,0.18)",
  },
  HIGH: {
    label: "High",
    color: "#E8B478",
    bg: "rgba(232,180,120,0.08)",
    border: "rgba(232,180,120,0.18)",
  },
  CRITICAL: {
    label: "Critical",
    color: "#E07878",
    bg: "rgba(220,120,120,0.08)",
    border: "rgba(220,120,120,0.18)",
  },
};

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
const AV = [
  "#6DB2F8",
  "#B996FF",
  "#73D29F",
  "#F0B85A",
  "#E87878",
  "#6DD2D2",
  "#D9B26C",
];
function ac(name: string) {
  let n = 0;
  for (let i = 0; i < name.length; i++) n += name.charCodeAt(i);
  return AV[n % AV.length];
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

/* ── Step indicator top-left ── */
function StepDots({ step, total = 4 }: { step: Step; total?: number }) {
  const labels = ["Details", "Timeline", "Priority & Head", "Assignment"];
  return (
    <div className="flex items-center gap-0">
      {Array.from({ length: total }, (_, i) => i + 1).map((s, i) => (
        <div key={s} className="flex items-center">
          <div className="flex items-center gap-1">
            <div
              className="rounded-full transition-all duration-[220ms]"
              style={{
                width: s === step ? 18 : 5,
                height: 5,
                background:
                  s === step
                    ? "rgba(184,155,114,0.55)"
                    : s < step
                      ? "rgba(184,155,114,0.25)"
                      : "#242220",
              }}
            />
            {s === step && (
              <span className="text-[9.5px] font-medium text-[#6A5E4A]">
                {labels[s - 1]}
              </span>
            )}
          </div>
          {i < total - 1 && (
            <div
              className="w-4 h-[1px] mx-1 rounded-full transition-colors duration-[220ms]"
              style={{
                background: s < step ? "rgba(184,155,114,0.18)" : "#1E1E1C",
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

/* ── Generic searchable dropdown ── */
function SearchDropdown<T extends { id: string; name: string }>({
  items,
  value,
  onChange,
  placeholder,
  loading = false,
  renderItem,
  renderSelected,
}: {
  items: T[];
  value: T | null;
  onChange: (v: T | null) => void;
  placeholder: string;
  loading?: boolean;
  renderItem?: (item: T, selected: boolean) => React.ReactNode;
  renderSelected?: (item: T) => React.ReactNode;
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
      items.filter((i) => i.name.toLowerCase().includes(query.toLowerCase())),
    [items, query],
  );

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full h-[40px] px-3 rounded-[10px] bg-[#1C1C1A] border flex items-center justify-between text-[12.5px] transition-all duration-[160ms]"
        style={{ borderColor: open ? "#343230" : "#242220" }}
      >
        {value ? (
          renderSelected ? (
            renderSelected(value)
          ) : (
            <span className="text-[#C8C3BC] font-medium">{value.name}</span>
          )
        ) : (
          <span className="text-[#38352F]">
            {loading ? "Loading…" : placeholder}
          </span>
        )}
        <ChevronDown
          size={12}
          className="text-[#46433F] flex-shrink-0 transition-transform duration-[160ms]"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0)" }}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+5px)] z-50 rounded-[11px] border border-[#242220] bg-[#181816] shadow-[0px_8px_22px_rgba(0,0,0,0.52)] overflow-hidden">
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
                placeholder="Search…"
                className="w-full h-[30px] pl-7 pr-2.5 rounded-[7px] bg-[#1E1E1C] border border-transparent text-[12px] text-[#D8D4CE] placeholder:text-[#38352F] outline-none focus:border-[#2C2A28] transition-colors duration-[150ms]"
              />
            </div>
          </div>
          <div
            className="max-h-[190px] overflow-y-auto py-1"
            style={{
              scrollbarWidth: "thin",
              scrollbarColor: "#242220 transparent",
            }}
          >
            {filtered.length === 0 && (
              <p className="text-[11.5px] text-[#38352F] text-center py-4">
                Nothing found.
              </p>
            )}
            {filtered.map((item) => {
              const sel = value?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onChange(sel ? null : item);
                    setOpen(false);
                    setQuery("");
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 text-[12px] text-left transition-colors duration-[100ms]"
                  style={{ background: sel ? "#1E1E1C" : "transparent" }}
                  onMouseEnter={(e) => {
                    if (!sel) e.currentTarget.style.background = "#1C1C1A";
                  }}
                  onMouseLeave={(e) => {
                    if (!sel) e.currentTarget.style.background = "transparent";
                  }}
                >
                  {renderItem ? (
                    renderItem(item, sel)
                  ) : (
                    <span style={{ color: sel ? "#C8C3BC" : "#8A847D" }}>
                      {item.name}
                    </span>
                  )}
                  {sel && (
                    <Check
                      size={10}
                      style={{ color: "rgba(184,155,114,0.60)", flexShrink: 0 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
          {value && (
            <div className="border-t border-[#1E1E1C] p-1">
              <button
                type="button"
                onClick={() => {
                  onChange(null);
                  setOpen(false);
                  setQuery("");
                }}
                className="w-full h-[28px] rounded-[6px] text-[11px] text-[#46433F] hover:bg-[#1E1E1C] hover:text-[#7A7570] flex items-center justify-center gap-1 transition-colors duration-[120ms]"
              >
                <X size={10} /> Clear
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ── Main component ── */
function CreateProjectPanel({ open, onClose }: Props) {
  const [tab, setTab] = useState<Tab>("CREATE");
  const [step, setStep] = useState<Step>(1);
  const [dir, setDir] = useState<1 | -1>(1);

  /* form */
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [head, setHead] = useState<(typeof DUMMY_HEADS)[0] | null>(null);
  const [department, setDepartment] = useState<
    (typeof DUMMY_DEPARTMENTS)[0] | null
  >(null);
  const [team, setTeam] = useState<(typeof DUMMY_TEAMS)[0] | null>(null);
  const [fieldError, setFieldError] = useState("");
  const [submitError, setSubmitError] = useState("");

  const { createProject, loading: creating } = useCreateProject();
  const { projects, approveProject, rejectProject } = useProjectApproval();

  const panelRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && step === 1 && tab === "CREATE")
      setTimeout(() => titleRef.current?.focus(), 100);
  }, [open, step, tab]);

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

  function handleClose() {
    onClose();
    setTimeout(() => {
      setStep(1);
      setDir(1);
      setTitle("");
      setDescription("");
      setStartDate("");
      setEndDate("");
      setPriority("MEDIUM");
      setHead(null);
      setDepartment(null);
      setTeam(null);
      setFieldError("");
      setSubmitError("");
    }, 200);
  }

  function goTo(next: Step) {
    setDir(next > step ? 1 : -1);
    setFieldError("");
    setStep(next);
  }

  function v1() {
    if (!title.trim()) return "Project title is required.";
    return "";
  }
  function v2() {
    if (!startDate) return "Start date is required.";
    if (!endDate) return "End date is required.";
    if (endDate < startDate) return "End date must be after start date.";
    return "";
  }

  async function handleCreate() {
    setSubmitError("");
    try {
      await createProject({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      handleClose();
    } catch (err: any) {
      setSubmitError(err?.response?.data?.error || "Failed to create project.");
    }
  }

  const pc = PRIORITY_CONFIG[priority];
  const teamsFiltered = useMemo<typeof DUMMY_TEAMS>(
    () =>
      department
        ? DUMMY_TEAMS.filter((t) => t.dept === department.name)
        : DUMMY_TEAMS,
    [department],
  );

  if (!open) return null;

  return (
    <>
      <style>{`
        @keyframes panelIn { from{opacity:0;transform:translateY(-5px) scale(0.988);}to{opacity:1;transform:translateY(0) scale(1);} }
        @keyframes slideR  { from{opacity:0;transform:translateX(14px);}to{opacity:1;transform:translateX(0);} }
        @keyframes slideL  { from{opacity:0;transform:translateX(-14px);}to{opacity:1;transform:translateX(0);} }
        @keyframes spin    { to{transform:rotate(360deg);} }
        .cproj-s::-webkit-scrollbar{width:3px;}
        .cproj-s::-webkit-scrollbar-track{background:transparent;}
        .cproj-s::-webkit-scrollbar-thumb{background:#242220;border-radius:4px;}
        input[type="date"]::-webkit-calendar-picker-indicator{filter:invert(0.3);}
      `}</style>

      <div
        ref={panelRef}
        style={{ animation: "panelIn 0.16s ease-out" }}
        className="
          absolute top-[46px] right-0 z-[200]
          w-[420px]
          max-h-[calc(100vh-110px)]
          rounded-[15px]
          border border-[#242220]
          bg-[#181816]
          shadow-[0px_12px_36px_rgba(0,0,0,0.55)]
          flex flex-col
          overflow-hidden
        "
      >
        {/* ── HEADER ── */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#1E1E1C] flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-[28px] h-[28px] rounded-[8px] bg-[#1C1C1A] border border-[#242220] flex items-center justify-center">
              <FolderKanban size={13} className="text-[#46433F]" />
            </div>
            <div>
              <p className="text-[13px] font-semibold text-[#D8D4CE] leading-tight">
                Project Workspace
              </p>
              <p className="text-[10px] text-[#38352F] mt-0.5">
                Create and review project initiatives
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-[26px] h-[26px] rounded-[7px] flex items-center justify-center text-[#38352F] bg-[#1C1C1A] border border-[#242220] hover:text-[#B0ABA4] hover:border-[#2C2A28] transition-all duration-[160ms]"
          >
            <X size={12} />
          </button>
        </div>

        {/* ── TABS — outside slider ── */}
        <div className="px-4 pt-3 pb-0 flex-shrink-0">
          <div className="flex gap-1 p-1 rounded-[10px] bg-[#1C1C1A] border border-[#242220]">
            {(["CREATE", "REQUESTS"] as Tab[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className="flex-1 h-[32px] rounded-[7px] text-[11.5px] font-medium flex items-center justify-center gap-1.5 transition-all duration-[160ms]"
                style={{
                  background: tab === t ? "#222020" : "transparent",
                  color: tab === t ? "#C8C3BC" : "#46433F",
                  border:
                    tab === t ? "1px solid #2C2A28" : "1px solid transparent",
                }}
              >
                {t === "CREATE" ? (
                  <Plus
                    size={10}
                    style={{
                      color: tab === t ? "rgba(184,155,114,0.60)" : "#38352F",
                    }}
                  />
                ) : (
                  <FolderKanban
                    size={10}
                    style={{
                      color: tab === t ? "rgba(184,155,114,0.60)" : "#38352F",
                    }}
                  />
                )}
                {t === "CREATE"
                  ? "Create Project"
                  : `Requests${projects?.length ? ` (${projects.length})` : ""}`}
              </button>
            ))}
          </div>
        </div>

        {/* ── BODY ── */}
        <div className="flex-1 min-h-0 overflow-y-auto cproj-s px-4 py-4">
          {/* ══════════════════════ CREATE TAB ══════════════════════ */}
          {tab === "CREATE" && (
            <div>
              {/* step indicator top-left */}
              <div className="flex items-center justify-between mb-4">
                <StepDots step={step} />
                <span className="text-[10px] text-[#38352F]">{step} / 4</span>
              </div>

              {/* ── STEP 1: Details ── */}
              {step === 1 && (
                <div
                  key="s1"
                  style={{
                    animation: `${dir === 1 ? "slideR" : "slideL"} 0.16s ease-out`,
                  }}
                  className="flex flex-col gap-3"
                >
                  <div>
                    <Label text="Project Title" />
                    <input
                      ref={titleRef}
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                        setFieldError("");
                      }}
                      placeholder="e.g. AI Workforce Expansion"
                      className="w-full h-[40px] px-3 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12.5px] text-[#D8D4CE] placeholder:text-[#2E2C2A] outline-none focus:border-[#343230] transition-colors duration-[160ms]"
                    />
                  </div>
                  <div>
                    <Label text="Strategic Goal" optional />
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe the long-term vision and execution plan…"
                      rows={4}
                      className="w-full px-3 py-2.5 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12.5px] text-[#D8D4CE] placeholder:text-[#2E2C2A] resize-none outline-none focus:border-[#343230] transition-colors duration-[160ms] leading-relaxed"
                    />
                  </div>
                  {fieldError && (
                    <p className="text-[11px] text-[#A07060]">{fieldError}</p>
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
                      background: "rgba(184,155,114,0.08)",
                      color: "rgba(184,155,114,0.60)",
                      border: "1px solid rgba(184,155,114,0.18)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background =
                        "rgba(184,155,114,0.13)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background =
                        "rgba(184,155,114,0.08)";
                    }}
                  >
                    Continue <ChevronRight size={12} />
                  </button>
                </div>
              )}

              {/* ── STEP 2: Timeline ── */}
              {step === 2 && (
                <div
                  key="s2"
                  style={{
                    animation: `${dir === 1 ? "slideR" : "slideL"} 0.16s ease-out`,
                  }}
                  className="flex flex-col gap-3"
                >
                  {/* title chip */}
                  <div
                    className="flex items-center gap-2 px-2.5 py-2 rounded-[8px]"
                    style={{
                      background: "#1C1C1A",
                      border: "1px solid #242220",
                    }}
                  >
                    <FolderKanban size={11} className="text-[#46433F]" />
                    <p className="text-[11.5px] text-[#7A7570] truncate">
                      {title}
                    </p>
                  </div>

                  {/* start date */}
                  <div>
                    <Label text="Start Date" />
                    <div className="relative">
                      <Calendar
                        size={12}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#46433F] pointer-events-none"
                      />
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => {
                          setStartDate(e.target.value);
                          setFieldError("");
                        }}
                        className="w-full h-[40px] pl-8 pr-3 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12.5px] text-[#D8D4CE] outline-none focus:border-[#343230] transition-colors duration-[160ms]"
                      />
                    </div>
                  </div>

                  {/* end date */}
                  <div>
                    <Label text="End Date" />
                    <div className="relative">
                      <Calendar
                        size={12}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#46433F] pointer-events-none"
                      />
                      <input
                        type="date"
                        value={endDate}
                        min={startDate}
                        onChange={(e) => {
                          setEndDate(e.target.value);
                          setFieldError("");
                        }}
                        className="w-full h-[40px] pl-8 pr-3 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12.5px] text-[#D8D4CE] outline-none focus:border-[#343230] transition-colors duration-[160ms]"
                      />
                    </div>
                  </div>

                  {/* duration chip if both selected */}
                  {startDate && endDate && endDate >= startDate && (
                    <div
                      className="flex items-center gap-1.5 px-2.5 py-2 rounded-[8px]"
                      style={{
                        background: "rgba(184,155,114,0.06)",
                        border: "1px solid rgba(184,155,114,0.14)",
                      }}
                    >
                      <Calendar
                        size={11}
                        style={{ color: "rgba(184,155,114,0.50)" }}
                      />
                      <p
                        className="text-[11px]"
                        style={{ color: "rgba(184,155,114,0.55)" }}
                      >
                        {Math.ceil(
                          (new Date(endDate).getTime() -
                            new Date(startDate).getTime()) /
                            (1000 * 60 * 60 * 24),
                        )}{" "}
                        days duration
                      </p>
                    </div>
                  )}

                  {fieldError && (
                    <p className="text-[11px] text-[#A07060]">{fieldError}</p>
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
                        background: "rgba(184,155,114,0.08)",
                        color: "rgba(184,155,114,0.60)",
                        border: "1px solid rgba(184,155,114,0.18)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background =
                          "rgba(184,155,114,0.13)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background =
                          "rgba(184,155,114,0.08)";
                      }}
                    >
                      Continue <ChevronRight size={12} />
                    </button>
                  </div>
                </div>
              )}

              {/* ── STEP 3: Priority + Head ── */}
              {step === 3 && (
                <div
                  key="s3"
                  style={{
                    animation: `${dir === 1 ? "slideR" : "slideL"} 0.16s ease-out`,
                  }}
                  className="flex flex-col gap-3"
                >
                  <div>
                    <Label text="Priority" />
                    <div className="grid grid-cols-4 gap-1.5">
                      {(
                        Object.entries(PRIORITY_CONFIG) as [
                          Priority,
                          typeof pc,
                        ][]
                      ).map(([key, cfg]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setPriority(key)}
                          className="h-[34px] rounded-[9px] text-[11px] font-medium flex items-center justify-center gap-1 transition-all duration-[150ms]"
                          style={{
                            background:
                              priority === key
                                ? cfg.bg
                                : "rgba(255,255,255,0.02)",
                            border: `1px solid ${priority === key ? cfg.border : "#242220"}`,
                            color: priority === key ? cfg.color : "#5A5650",
                          }}
                        >
                          <Flag
                            size={9}
                            style={{
                              color: priority === key ? cfg.color : "#3A3835",
                            }}
                          />
                          {cfg.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label text="Head of Project" optional />
                    <SearchDropdown
                      items={DUMMY_HEADS}
                      value={head}
                      onChange={setHead as any}
                      placeholder="Search and assign a project head"
                      renderSelected={(item) => (
                        <div className="flex items-center gap-2">
                          <div
                            className="w-[20px] h-[20px] rounded-full flex items-center justify-center text-[8px] font-bold flex-shrink-0"
                            style={{
                              background: `${ac(item.name)}18`,
                              border: `1px solid ${ac(item.name)}28`,
                              color: `${ac(item.name)}CC`,
                            }}
                          >
                            {getInitials(item.name)}
                          </div>
                          <span className="text-[12.5px] font-medium text-[#C8C3BC] truncate">
                            {item.name}
                          </span>
                        </div>
                      )}
                      renderItem={(item, sel) => (
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-[24px] h-[24px] rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0"
                            style={{
                              background: `${ac(item.name)}18`,
                              border: `1px solid ${ac(item.name)}28`,
                              color: `${ac(item.name)}CC`,
                            }}
                          >
                            {getInitials(item.name)}
                          </div>
                          <div className="min-w-0">
                            <p
                              className="text-[12px] truncate"
                              style={{ color: sel ? "#C8C3BC" : "#8A847D" }}
                            >
                              {item.name}
                            </p>
                            <p className="text-[10px] text-[#46433F] truncate">
                              {(item as any).title}
                            </p>
                          </div>
                        </div>
                      )}
                    />
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => goTo(2)}
                      className="flex-1 h-[38px] rounded-[10px] text-[12px] font-medium flex items-center justify-center gap-1.5 border border-[#242220] text-[#5A5650] hover:bg-[#1C1C1A] hover:text-[#B0ABA4] hover:border-[#2C2A28] transition-all duration-[160ms]"
                    >
                      <ChevronLeft size={12} /> Back
                    </button>
                    <button
                      type="button"
                      onClick={() => goTo(4)}
                      className="flex-1 h-[38px] rounded-[10px] text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-all duration-[160ms]"
                      style={{
                        background: "rgba(184,155,114,0.08)",
                        color: "rgba(184,155,114,0.60)",
                        border: "1px solid rgba(184,155,114,0.18)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background =
                          "rgba(184,155,114,0.13)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background =
                          "rgba(184,155,114,0.08)";
                      }}
                    >
                      Continue <ChevronRight size={12} />
                    </button>
                  </div>
                </div>
              )}

              {/* ── STEP 4: Department + Team ── */}
              {step === 4 && (
                <div
                  key="s4"
                  style={{
                    animation: `${dir === 1 ? "slideR" : "slideL"} 0.16s ease-out`,
                  }}
                  className="flex flex-col gap-3"
                >
                  {/* summary row */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <div
                      className="flex items-center gap-1 px-2 py-1 rounded-[6px] text-[10px]"
                      style={{
                        background: "#1C1C1A",
                        border: "1px solid #242220",
                        color: "#7A7570",
                      }}
                    >
                      <FolderKanban size={9} className="text-[#46433F]" />{" "}
                      {title}
                    </div>
                    <div
                      className="flex items-center gap-1 px-2 py-1 rounded-[6px] text-[10px]"
                      style={{
                        background: PRIORITY_CONFIG[priority].bg,
                        border: `1px solid ${PRIORITY_CONFIG[priority].border}`,
                        color: PRIORITY_CONFIG[priority].color,
                      }}
                    >
                      <Flag size={9} /> {PRIORITY_CONFIG[priority].label}
                    </div>
                  </div>

                  <div>
                    <Label text="Department" optional />
                    <SearchDropdown
                      items={DUMMY_DEPARTMENTS}
                      value={department}
                      onChange={(d) => {
                        setDepartment(d as any);
                        setTeam(null);
                      }}
                      placeholder="Assign to a department"
                      renderSelected={(item) => (
                        <div className="flex items-center gap-2">
                          <span
                            className="w-[18px] h-[18px] rounded-[5px] flex items-center justify-center text-[9px]"
                            style={{
                              background: `${(item as any).color}15`,
                              color: (item as any).color,
                              border: `1px solid ${(item as any).color}25`,
                            }}
                          >
                            {(item as any).icon}
                          </span>
                          <span className="text-[12.5px] font-medium text-[#C8C3BC]">
                            {item.name}
                          </span>
                        </div>
                      )}
                      renderItem={(item, sel) => (
                        <div className="flex items-center gap-2">
                          <span
                            className="w-[18px] h-[18px] rounded-[5px] flex items-center justify-center text-[9px]"
                            style={{
                              background: `${(item as any).color}15`,
                              color: (item as any).color,
                              border: `1px solid ${(item as any).color}22`,
                            }}
                          >
                            {(item as any).icon}
                          </span>
                          <span style={{ color: sel ? "#C8C3BC" : "#8A847D" }}>
                            {item.name}
                          </span>
                        </div>
                      )}
                    />
                  </div>

                  <div>
                    <Label text="Team" optional />
                    <SearchDropdown
                      items={teamsFiltered}
                      value={team}
                      onChange={setTeam as any}
                      placeholder={
                        department
                          ? `Teams in ${department.name}`
                          : "Select a team"
                      }
                      renderSelected={(item) => (
                        <div className="flex items-center gap-2">
                          <Users
                            size={11}
                            className="text-[#46433F] flex-shrink-0"
                          />
                          <span className="text-[12.5px] font-medium text-[#C8C3BC]">
                            {item.name}
                          </span>
                        </div>
                      )}
                      renderItem={(item, sel) => (
                        <div className="flex flex-col">
                          <span style={{ color: sel ? "#C8C3BC" : "#8A847D" }}>
                            {item.name}
                          </span>
                          <span className="text-[10px] text-[#46433F]">
                            {(item as any).dept}
                          </span>
                        </div>
                      )}
                    />
                    {department && (
                      <p className="text-[10px] text-[#38352F] mt-1">
                        Showing teams in {department.name}
                      </p>
                    )}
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
                        size={11}
                        className="text-[#A06060] flex-shrink-0"
                      />
                      <p className="text-[11px] text-[#A06060]">
                        {submitError}
                      </p>
                    </div>
                  )}

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => goTo(3)}
                      disabled={creating}
                      className="flex-1 h-[38px] rounded-[10px] text-[12px] font-medium flex items-center justify-center gap-1.5 border border-[#242220] text-[#5A5650] hover:bg-[#1C1C1A] hover:text-[#B0ABA4] hover:border-[#2C2A28] transition-all duration-[160ms] disabled:opacity-40"
                    >
                      <ChevronLeft size={12} /> Back
                    </button>
                    <button
                      type="button"
                      onClick={handleCreate}
                      disabled={creating}
                      className="flex-1 h-[38px] rounded-[10px] text-[12px] font-semibold flex items-center justify-center gap-2 transition-all duration-[160ms] disabled:opacity-45"
                      style={{
                        background: "rgba(184,155,114,0.10)",
                        color: "rgba(184,155,114,0.65)",
                        border: "1px solid rgba(184,155,114,0.20)",
                      }}
                      onMouseEnter={(e) => {
                        if (!creating)
                          e.currentTarget.style.background =
                            "rgba(184,155,114,0.15)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background =
                          "rgba(184,155,114,0.10)";
                      }}
                    >
                      {creating ? (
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
                          <Plus size={12} /> Launch Project
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ══════════════════════ REQUESTS TAB ══════════════════════ */}
          {tab === "REQUESTS" && (
            <div className="flex flex-col gap-2.5">
              {(!projects || projects.length === 0) && (
                <div
                  className="flex flex-col items-center justify-center py-12 rounded-[12px]"
                  style={{ background: "#1A1918", border: "1px solid #222020" }}
                >
                  <div
                    className="w-[36px] h-[36px] rounded-[10px] flex items-center justify-center mb-3"
                    style={{
                      background: "rgba(184,155,114,0.07)",
                      border: "1px solid rgba(184,155,114,0.14)",
                    }}
                  >
                    <FolderKanban
                      size={15}
                      style={{ color: "rgba(184,155,114,0.40)" }}
                    />
                  </div>
                  <p className="text-[12.5px] font-medium text-[#3E3C38] mb-1">
                    No pending requests
                  </p>
                  <p className="text-[11px] text-[#2E2C29] text-center max-w-[180px]">
                    Project requests from managers will appear here.
                  </p>
                </div>
              )}

              {projects?.map((project: any) => (
                <div
                  key={project._id}
                  className="rounded-[12px] border border-[#242220] bg-[#1C1C1A] p-3.5 hover:border-[#2C2A28] hover:bg-[#1E1E1C] transition-colors duration-[160ms]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div
                        className="w-[30px] h-[30px] rounded-[8px] flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{
                          background: "rgba(184,155,114,0.08)",
                          border: "1px solid rgba(184,155,114,0.16)",
                        }}
                      >
                        <FolderKanban
                          size={13}
                          style={{ color: "rgba(184,155,114,0.55)" }}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-semibold text-[#D0CBC4] truncate">
                          {project.title}
                        </p>
                        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                          <span className="text-[10.5px] text-[#46433F]">
                            by {project.requestedBy}
                          </span>
                          <span className="w-[2px] h-[2px] rounded-full bg-[#38352F]" />
                          <span className="text-[10.5px] text-[#38352F]">
                            {project.createdAt}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        onClick={() => approveProject(project.id)}
                        className="h-[30px] px-3 rounded-[8px] text-[11px] font-medium flex items-center gap-1 transition-all duration-[150ms]"
                        style={{
                          background: "rgba(115,210,159,0.07)",
                          border: "1px solid rgba(115,210,159,0.16)",
                          color: "rgba(115,210,159,0.65)",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background =
                            "rgba(115,210,159,0.12)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background =
                            "rgba(115,210,159,0.07)";
                        }}
                      >
                        <CheckCircle2 size={10} /> Approve
                      </button>
                      <button
                        onClick={() => rejectProject(project.id)}
                        className="h-[30px] px-3 rounded-[8px] text-[11px] font-medium flex items-center gap-1 transition-all duration-[150ms]"
                        style={{
                          background: "rgba(220,100,100,0.07)",
                          border: "1px solid rgba(220,100,100,0.16)",
                          color: "rgba(220,100,100,0.60)",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background =
                            "rgba(220,100,100,0.12)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background =
                            "rgba(220,100,100,0.07)";
                        }}
                      >
                        <XCircle size={10} /> Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default CreateProjectPanel;
