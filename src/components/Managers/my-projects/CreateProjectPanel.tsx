import React, { useState, useRef, useEffect, useMemo, KeyboardEvent } from "react";
import {
  X, FolderKanban, ChevronLeft, ChevronRight, Search,
  Check, ChevronDown, Calendar, Flag, Users, Building2,
  UserCheck, Tag, Plus, AlertCircle,
} from "lucide-react";
import { useCreateProject } from "../../../hook/projects/useCreateProject";

type Props = {
  open: boolean;
  onClose: () => void;
};

type Step     = 1 | 2 | 3;
type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

/* ── Dummy data ── */
const DUMMY_DEPARTMENTS = [
  { id: "d1", name: "Engineering",  icon: "⚙", color: "#6DB2F8" },
  { id: "d2", name: "Design",       icon: "✦", color: "#B996FF" },
  { id: "d3", name: "Marketing",    icon: "◈", color: "#F0B85A" },
  { id: "d4", name: "Operations",   icon: "⬡", color: "#73D29F" },
  { id: "d5", name: "Finance",      icon: "◇", color: "#E8B478" },
  { id: "d6", name: "HR",           icon: "❖", color: "#E87878" },
  { id: "d7", name: "Product",      icon: "◉", color: "#6DB2F8" },
  { id: "d8", name: "Legal",        icon: "◆", color: "#B89B72" },
  { id: "d9", name: "Sales",        icon: "▲", color: "#73D29F" },
];

const DUMMY_TEAMS = [
  { id: "t1",  name: "Platform Team",    dept: "Engineering" },
  { id: "t2",  name: "Mobile Team",      dept: "Engineering" },
  { id: "t3",  name: "DevOps Team",      dept: "Engineering" },
  { id: "t4",  name: "Design Systems",   dept: "Design" },
  { id: "t5",  name: "Brand Team",       dept: "Design" },
  { id: "t6",  name: "Growth Team",      dept: "Marketing" },
  { id: "t7",  name: "Content Team",     dept: "Marketing" },
  { id: "t8",  name: "Analytics Team",   dept: "Operations" },
  { id: "t9",  name: "Product Core",     dept: "Product" },
  { id: "t10", name: "Revenue Team",     dept: "Sales" },
  { id: "t11", name: "Compliance Team",  dept: "Legal" },
  { id: "t12", name: "People Ops",       dept: "HR" },
];

/* logged-in manager (static) */
const ME = { name: "Naman Jain", role: "Engineering Manager" };

const PRIORITY_CONFIG: Record<Priority, {
  label: string; color: string; bg: string; border: string; icon: string;
}> = {
  LOW:      { label: "Low",      color: "rgba(115,210,159,0.70)", bg: "rgba(115,210,159,0.07)",  border: "rgba(115,210,159,0.18)",  icon: "▽" },
  MEDIUM:   { label: "Medium",   color: "rgba(109,178,248,0.70)", bg: "rgba(109,178,248,0.07)",  border: "rgba(109,178,248,0.18)",  icon: "◈" },
  HIGH:     { label: "High",     color: "rgba(240,158,90,0.75)",  bg: "rgba(240,158,90,0.07)",   border: "rgba(240,158,90,0.18)",   icon: "▲" },
  CRITICAL: { label: "Critical", color: "rgba(220,100,100,0.75)", bg: "rgba(220,100,100,0.07)",  border: "rgba(220,100,100,0.18)",  icon: "⚠" },
};

/* ── helpers ── */
function getInitials(name: string) {
  if (!name) return "--";
  return name.trim().split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
}
const AV_COLORS = ["#6DB2F8","#B996FF","#73D29F","#F0B85A","#E87878","#6DD2D2"];
function avatarColor(name: string) {
  let n = 0; for (let i = 0; i < name.length; i++) n += name.charCodeAt(i);
  return AV_COLORS[n % AV_COLORS.length];
}

/* ── Label ── */
function Label({ text, optional }: { text: string; optional?: boolean }) {
  return (
    <div className="flex items-center gap-2 mb-1.5">
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#4E4A46]">{text}</p>
      {optional && (
        <span className="text-[9.5px] text-[#3A3835] bg-[#1C1C1A] border border-[#242220] px-1.5 py-0.5 rounded-[4px]">
          optional
        </span>
      )}
    </div>
  );
}

/* ── Step indicator top-left ── */
function StepDots({ step }: { step: Step }) {
  const labels: Record<Step, string> = { 1: "Basics", 2: "Timeline & Priority", 3: "Assignment" };
  return (
    <div className="flex items-center gap-0">
      {([1, 2, 3] as Step[]).map((s, i) => (
        <div key={s} className="flex items-center">
          <div className="flex items-center gap-1">
            <div
              className="rounded-full transition-all duration-[200ms]"
              style={{
                width: s === step ? 18 : 5,
                height: 5,
                background:
                  s === step
                    ? "rgba(109,178,248,0.50)"
                    : s < step
                    ? "rgba(109,178,248,0.22)"
                    : "#242220",
              }}
            />
            {s === step && (
              <span className="text-[9.5px] font-medium text-[#4A6A80]">{labels[s]}</span>
            )}
          </div>
          {i < 2 && (
            <div className="w-4 h-[1px] mx-1 rounded-full transition-colors duration-[200ms]"
              style={{ background: s < step ? "rgba(109,178,248,0.16)" : "#1E1E1C" }} />
          )}
        </div>
      ))}
    </div>
  );
}

/* ── Searchable dropdown ── */
function SearchDropdown<T extends { id: string; name: string }>({
  items, value, onChange, placeholder,
  renderItem, renderSelected,
}: {
  items: T[]; value: T | null; onChange: (v: T | null) => void;
  placeholder: string;
  renderItem?: (item: T, selected: boolean) => React.ReactNode;
  renderSelected?: (item: T) => React.ReactNode;
}) {
  const [open, setOpen]   = useState(false);
  const [query, setQuery] = useState("");
  const ref      = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function h(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) { setOpen(false); setQuery(""); }
    }
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 10); }, [open]);

  const filtered = useMemo(
    () => items.filter(i => i.name.toLowerCase().includes(query.toLowerCase())),
    [items, query]
  );

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full h-[40px] px-3 rounded-[10px] bg-[#1C1C1A] border flex items-center justify-between text-[12.5px] transition-all duration-[160ms]"
        style={{ borderColor: open ? "#343230" : "#242220" }}
      >
        {value
          ? (renderSelected ? renderSelected(value) : <span className="text-[#C8C3BC] font-medium truncate">{value.name}</span>)
          : <span className="text-[#38352F]">{placeholder}</span>
        }
        <ChevronDown size={12} className="text-[#46433F] flex-shrink-0 ml-2 transition-transform duration-[160ms]"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0)" }} />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+5px)] z-[60] rounded-[11px] border border-[#242220] bg-[#181816] shadow-[0px_8px_22px_rgba(0,0,0,0.52)] overflow-hidden">
          <div className="p-1.5 border-b border-[#1E1E1C]">
            <div className="relative">
              <Search size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#38352F] pointer-events-none" />
              <input
                ref={inputRef} value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search…"
                className="w-full h-[30px] pl-7 pr-2.5 rounded-[7px] bg-[#1E1E1C] border border-transparent text-[12px] text-[#D8D4CE] placeholder:text-[#38352F] outline-none focus:border-[#2C2A28] transition-colors duration-[140ms]"
              />
            </div>
          </div>
          <div className="max-h-[180px] overflow-y-auto py-1" style={{ scrollbarWidth: "thin", scrollbarColor: "#242220 transparent" }}>
            {filtered.length === 0 && <p className="text-[11.5px] text-[#38352F] text-center py-4">Nothing found.</p>}
            {filtered.map(item => {
              const sel = value?.id === item.id;
              return (
                <button key={item.id} type="button"
                  onClick={() => { onChange(sel ? null : item); setOpen(false); setQuery(""); }}
                  className="w-full flex items-center justify-between px-3 py-2 text-[12px] text-left transition-colors duration-[100ms]"
                  style={{ background: sel ? "#1E1E1C" : "transparent" }}
                  onMouseEnter={e => { if (!sel) e.currentTarget.style.background = "#1C1C1A"; }}
                  onMouseLeave={e => { if (!sel) e.currentTarget.style.background = sel ? "#1E1E1C" : "transparent"; }}
                >
                  {renderItem ? renderItem(item, sel) : (
                    <span style={{ color: sel ? "#C8C3BC" : "#8A847D" }}>{item.name}</span>
                  )}
                  {sel && <Check size={10} style={{ color: "rgba(109,178,248,0.55)", flexShrink: 0 }} />}
                </button>
              );
            })}
          </div>
          {value && (
            <div className="border-t border-[#1E1E1C] p-1">
              <button type="button" onClick={() => { onChange(null); setOpen(false); setQuery(""); }}
                className="w-full h-[28px] rounded-[6px] text-[11px] text-[#46433F] hover:bg-[#1E1E1C] hover:text-[#7A7570] flex items-center justify-center gap-1 transition-colors duration-[100ms]">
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
  const [step, setStep]  = useState<Step>(1);
  const [dir, setDir]    = useState<1 | -1>(1);

  /* form */
  const [title, setTitle]           = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags]             = useState<string[]>([]);
  const [tagInput, setTagInput]     = useState("");
  const [startDate, setStartDate]   = useState("");
  const [endDate, setEndDate]       = useState("");
  const [priority, setPriority]     = useState<Priority>("MEDIUM");
  const [department, setDepartment] = useState<typeof DUMMY_DEPARTMENTS[0] | null>(null);
  const [team, setTeam]             = useState<typeof DUMMY_TEAMS[0] | null>(null);
  const [fieldError, setFieldError] = useState("");
  const [submitError, setSubmitError] = useState("");

  const { createProject, loading } = useCreateProject();
  const panelRef  = useRef<HTMLDivElement>(null);
  const titleRef  = useRef<HTMLInputElement>(null);
  const tagRef    = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && step === 1) setTimeout(() => titleRef.current?.focus(), 100);
  }, [open, step]);

  useEffect(() => {
    function h(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) onClose();
    }
    if (open) document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open, onClose]);

  useEffect(() => {
    function h(e: globalThis.KeyboardEvent) { if (e.key === "Escape") onClose(); }
    if (open) window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);

  function handleClose() {
    onClose();
    setTimeout(() => {
      setStep(1); setDir(1); setTitle(""); setDescription(""); setTags([]);
      setTagInput(""); setStartDate(""); setEndDate(""); setPriority("MEDIUM");
      setDepartment(null); setTeam(null); setFieldError(""); setSubmitError("");
    }, 200);
  }

  function goTo(next: Step) {
    setDir(next > step ? 1 : -1);
    setFieldError("");
    setStep(next);
  }

  /* tag input */
  function handleTagKey(e: KeyboardEvent<HTMLInputElement>) {
    if ((e.key === "Enter" || e.key === ",") && tagInput.trim()) {
      e.preventDefault();
      const clean = tagInput.replace(",", "").trim();
      if (clean && !tags.includes(clean)) setTags(t => [...t, clean]);
      setTagInput("");
    }
    if (e.key === "Backspace" && tagInput === "" && tags.length) {
      setTags(t => t.slice(0, -1));
    }
  }
  function removeTag(i: number) { setTags(t => t.filter((_, idx) => idx !== i)); }

  /* validation */
  function v1() { if (!title.trim()) return "Project name is required."; return ""; }

  async function handleCreate() {
    setSubmitError("");
    try {
      await createProject({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        tags,
      });
      handleClose();
    } catch (err: any) {
      setSubmitError(err?.response?.data?.error || "Failed to submit project.");
    }
  }

  /* filtered teams */
  const filteredTeams = useMemo<typeof DUMMY_TEAMS>(
    () => department ? DUMMY_TEAMS.filter(t => t.dept === department.name) : DUMMY_TEAMS,
    [department]
  );

  if (!open) return null;

  const pc = PRIORITY_CONFIG[priority];
  const meColor = avatarColor(ME.name);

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
        input[type="date"]::-webkit-calendar-picker-indicator{filter:invert(0.28) sepia(0.1);}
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
              <p className="text-[13px] font-semibold text-[#D8D4CE] leading-tight">Create Project</p>
              <p className="text-[10px] text-[#38352F] mt-0.5">Submit a project initiative</p>
            </div>
          </div>
          <button type="button" onClick={handleClose}
            className="w-[26px] h-[26px] rounded-[7px] flex items-center justify-center text-[#38352F] bg-[#1C1C1A] border border-[#242220] hover:text-[#B0ABA4] hover:border-[#2C2A28] transition-all duration-[160ms]">
            <X size={12} />
          </button>
        </div>

        {/* ── BODY ── */}
        <div className="flex-1 min-h-0 overflow-y-auto cproj-s px-4 py-4">

          {/* step indicator */}
          <div className="flex items-center justify-between mb-4">
            <StepDots step={step} />
            <span className="text-[10px] text-[#38352F]">{step} / 3</span>
          </div>

          {/* ════ STEP 1 — Basics ════ */}
          {step === 1 && (
            <div key="s1" style={{ animation: `${dir === 1 ? "slideR" : "slideL"} 0.16s ease-out` }}
              className="flex flex-col gap-3">

              {/* locked head strip */}
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-[9px]"
                style={{ background: "#1C1C1A", border: "1px solid #242220" }}>
                <div className="w-[26px] h-[26px] rounded-full flex items-center justify-center text-[9.5px] font-bold flex-shrink-0"
                  style={{ background: `${meColor}15`, border: `1px solid ${meColor}28`, color: `${meColor}BB` }}>
                  {getInitials(ME.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-medium truncate" style={{ color: "rgba(109,178,248,0.55)" }}>
                    {ME.name}
                    <span className="font-normal ml-1" style={{ color: "rgba(109,178,248,0.35)" }}>
                      — Project Head (you)
                    </span>
                  </p>
                  <p className="text-[10px] text-[#38352F]">{ME.role}</p>
                </div>
                <UserCheck size={12} style={{ color: "rgba(109,178,248,0.32)", flexShrink: 0 }} />
              </div>

              {/* project name */}
              <div>
                <Label text="Project Name" />
                <input
                  ref={titleRef}
                  value={title}
                  onChange={e => { setTitle(e.target.value); setFieldError(""); }}
                  placeholder="e.g. Workforce Mobile App"
                  className="w-full h-[40px] px-3 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12.5px] text-[#D8D4CE] placeholder:text-[#2E2C2A] outline-none focus:border-[#343230] transition-colors duration-[160ms]"
                />
              </div>

              {/* description */}
              <div>
                <Label text="Description" optional />
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value.slice(0, 280))}
                  placeholder="What is this project about?"
                  rows={3}
                  className="w-full px-3 py-2.5 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12.5px] text-[#D8D4CE] placeholder:text-[#2E2C2A] resize-none outline-none focus:border-[#343230] transition-colors duration-[160ms] leading-relaxed"
                />
                <p className="text-[10px] text-[#38352F] text-right mt-0.5">{description.length} / 280</p>
              </div>

              {/* tags */}
              <div>
                <Label text="Tags" optional />
                <div
                  className="flex flex-wrap gap-1.5 px-3 py-2 rounded-[10px] border border-[#242220] bg-[#1C1C1A] min-h-[40px] items-center cursor-text transition-colors duration-[160ms]"
                  onClick={() => tagRef.current?.focus()}
                >
                  {tags.map((tag, i) => (
                    <span key={i} className="flex items-center gap-1 px-2 py-0.5 rounded-[6px] text-[11px]"
                      style={{ background: "rgba(109,178,248,0.07)", border: "1px solid rgba(109,178,248,0.16)", color: "rgba(109,178,248,0.60)" }}>
                      {tag}
                      <button type="button" onClick={e => { e.stopPropagation(); removeTag(i); }}
                        className="text-[12px] leading-none hover:text-[rgba(109,178,248,0.90)] transition-colors">
                        ×
                      </button>
                    </span>
                  ))}
                  <input
                    ref={tagRef}
                    value={tagInput}
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={handleTagKey}
                    placeholder={tags.length === 0 ? "mobile, ai… press Enter" : ""}
                    className="border-none outline-none bg-transparent text-[12px] text-[#D8D4CE] placeholder:text-[#38352F] min-w-[80px]"
                  />
                </div>
              </div>

              {fieldError && <p className="text-[11px] text-[#A07060]">{fieldError}</p>}

              <button type="button"
                onClick={() => { const e = v1(); if (e) { setFieldError(e); return; } goTo(2); }}
                className="w-full h-[38px] rounded-[10px] text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-all duration-[160ms] mt-1"
                style={{ background: "rgba(109,178,248,0.07)", color: "rgba(109,178,248,0.58)", border: "1px solid rgba(109,178,248,0.16)" }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(109,178,248,0.12)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "rgba(109,178,248,0.07)"; }}
              >
                Continue <ChevronRight size={12} />
              </button>
            </div>
          )}

          {/* ════ STEP 2 — Timeline & Priority ════ */}
          {step === 2 && (
            <div key="s2" style={{ animation: `${dir === 1 ? "slideR" : "slideL"} 0.16s ease-out` }}
              className="flex flex-col gap-3">

              {/* title chip */}
              <div className="flex items-center gap-2 px-2.5 py-2 rounded-[8px]" style={{ background: "#1C1C1A", border: "1px solid #242220" }}>
                <FolderKanban size={11} className="text-[#46433F]" />
                <p className="text-[11.5px] text-[#7A7570] truncate">{title}</p>
              </div>

              {/* dates */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label text="Start Date" />
                  <div className="relative">
                    <Calendar size={11} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#46433F] pointer-events-none" />
                    <input type="date" value={startDate}
                      onChange={e => { setStartDate(e.target.value); setFieldError(""); }}
                      style={{ colorScheme: "dark" }}
                      className="w-full h-[40px] pl-8 pr-3 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12px] text-[#D8D4CE] outline-none focus:border-[#343230] transition-colors duration-[160ms]"
                    />
                  </div>
                </div>
                <div>
                  <Label text="Deadline" />
                  <div className="relative">
                    <Calendar size={11} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#46433F] pointer-events-none" />
                    <input type="date" value={endDate} min={startDate}
                      onChange={e => { setEndDate(e.target.value); setFieldError(""); }}
                      style={{ colorScheme: "dark" }}
                      className="w-full h-[40px] pl-8 pr-3 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12px] text-[#D8D4CE] outline-none focus:border-[#343230] transition-colors duration-[160ms]"
                    />
                  </div>
                </div>
              </div>

              {/* duration chip */}
              {startDate && endDate && endDate >= startDate && (
                <div className="flex items-center gap-1.5 px-2.5 py-2 rounded-[8px]"
                  style={{ background: "rgba(109,178,248,0.05)", border: "1px solid rgba(109,178,248,0.12)" }}>
                  <Calendar size={10} style={{ color: "rgba(109,178,248,0.40)" }} />
                  <p className="text-[10.5px]" style={{ color: "rgba(109,178,248,0.48)" }}>
                    {Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / 86400000)} days
                  </p>
                </div>
              )}

              {/* priority */}
              <div>
                <Label text="Priority" />
                <div className="grid grid-cols-4 gap-1.5">
                  {(Object.entries(PRIORITY_CONFIG) as [Priority, typeof pc][]).map(([key, cfg]) => (
                    <button key={key} type="button" onClick={() => setPriority(key)}
                      className="h-[34px] rounded-[9px] text-[11px] font-medium flex items-center justify-center gap-1 transition-all duration-[150ms]"
                      style={{
                        background: priority === key ? cfg.bg : "rgba(255,255,255,0.02)",
                        border: `1px solid ${priority === key ? cfg.border : "#242220"}`,
                        color: priority === key ? cfg.color : "#5A5650",
                      }}>
                      <span className="text-[9px]">{cfg.icon}</span>
                      {cfg.label}
                    </button>
                  ))}
                </div>
              </div>

              {fieldError && <p className="text-[11px] text-[#A07060]">{fieldError}</p>}

              <div className="flex gap-2 mt-1">
                <button type="button" onClick={() => goTo(1)}
                  className="flex-1 h-[38px] rounded-[10px] text-[12px] font-medium flex items-center justify-center gap-1.5 border border-[#242220] text-[#5A5650] hover:bg-[#1C1C1A] hover:text-[#B0ABA4] hover:border-[#2C2A28] transition-all duration-[160ms]">
                  <ChevronLeft size={12} /> Back
                </button>
                <button type="button" onClick={() => goTo(3)}
                  className="flex-1 h-[38px] rounded-[10px] text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-all duration-[160ms]"
                  style={{ background: "rgba(109,178,248,0.07)", color: "rgba(109,178,248,0.58)", border: "1px solid rgba(109,178,248,0.16)" }}
                  onMouseEnter={e => { e.currentTarget.style.background = "rgba(109,178,248,0.12)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "rgba(109,178,248,0.07)"; }}>
                  Continue <ChevronRight size={12} />
                </button>
              </div>
            </div>
          )}

          {/* ════ STEP 3 — Assignment ════ */}
          {step === 3 && (
            <div key="s3" style={{ animation: `${dir === 1 ? "slideR" : "slideL"} 0.16s ease-out` }}
              className="flex flex-col gap-3">

              {/* summary chips */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <div className="flex items-center gap-1 px-2 py-1 rounded-[6px] text-[10px]"
                  style={{ background: "#1C1C1A", border: "1px solid #242220", color: "#7A7570" }}>
                  <FolderKanban size={9} className="text-[#46433F]" /> {title}
                </div>
                <div className="flex items-center gap-1 px-2 py-1 rounded-[6px] text-[10px]"
                  style={{ background: pc.bg, border: `1px solid ${pc.border}`, color: pc.color }}>
                  <span className="text-[9px]">{pc.icon}</span> {pc.label}
                </div>
              </div>

              {/* department */}
              <div>
                <Label text="Department" optional />
                <SearchDropdown
                  items={DUMMY_DEPARTMENTS}
                  value={department}
                  onChange={d => { setDepartment(d as any); setTeam(null); }}
                  placeholder="Assign to a department"
                  renderSelected={item => (
                    <div className="flex items-center gap-2">
                      <span className="w-[18px] h-[18px] rounded-[5px] flex items-center justify-center text-[9px]"
                        style={{ background: `${(item as any).color}15`, color: (item as any).color, border: `1px solid ${(item as any).color}25` }}>
                        {(item as any).icon}
                      </span>
                      <span className="text-[12.5px] font-medium text-[#C8C3BC] truncate">{item.name}</span>
                    </div>
                  )}
                  renderItem={(item, sel) => (
                    <div className="flex items-center gap-2.5">
                      <span className="w-[18px] h-[18px] rounded-[5px] flex items-center justify-center text-[9px]"
                        style={{ background: `${(item as any).color}15`, color: (item as any).color, border: `1px solid ${(item as any).color}22` }}>
                        {(item as any).icon}
                      </span>
                      <span style={{ color: sel ? "#C8C3BC" : "#8A847D" }}>{item.name}</span>
                    </div>
                  )}
                />
              </div>

              {/* team */}
              <div>
                <Label text="Team" optional />
                <SearchDropdown
                  items={filteredTeams}
                  value={team}
                  onChange={setTeam as any}
                  placeholder={department ? `Teams in ${department.name}` : "Select a team"}
                  renderSelected={item => (
                    <div className="flex items-center gap-2">
                      <Users size={11} className="text-[#46433F] flex-shrink-0" />
                      <span className="text-[12.5px] font-medium text-[#C8C3BC] truncate">{item.name}</span>
                    </div>
                  )}
                  renderItem={(item, sel) => (
                    <div className="flex flex-col">
                      <span style={{ color: sel ? "#C8C3BC" : "#8A847D" }}>{item.name}</span>
                      <span className="text-[10px] text-[#46433F]">{(item as any).dept}</span>
                    </div>
                  )}
                />
                {department && (
                  <p className="text-[10px] text-[#38352F] mt-1">Showing teams in {department.name}</p>
                )}
              </div>

              {submitError && (
                <div className="flex items-center gap-2 px-2.5 py-2 rounded-[8px]"
                  style={{ background: "rgba(180,80,80,0.07)", border: "1px solid rgba(180,80,80,0.16)" }}>
                  <AlertCircle size={11} className="text-[#A06060] flex-shrink-0" />
                  <p className="text-[11px] text-[#A06060]">{submitError}</p>
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => goTo(2)} disabled={loading}
                  className="flex-1 h-[38px] rounded-[10px] text-[12px] font-medium flex items-center justify-center gap-1.5 border border-[#242220] text-[#5A5650] hover:bg-[#1C1C1A] hover:text-[#B0ABA4] hover:border-[#2C2A28] transition-all duration-[160ms] disabled:opacity-40">
                  <ChevronLeft size={12} /> Back
                </button>
                <button type="button" onClick={handleCreate} disabled={loading}
                  className="flex-1 h-[38px] rounded-[10px] text-[12px] font-semibold flex items-center justify-center gap-2 transition-all duration-[160ms] disabled:opacity-45"
                  style={{ background: "rgba(240,158,90,0.08)", color: "rgba(240,158,90,0.65)", border: "1px solid rgba(240,158,90,0.18)" }}
                  onMouseEnter={e => { if (!loading) e.currentTarget.style.background = "rgba(240,158,90,0.13)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "rgba(240,158,90,0.08)"; }}>
                  {loading ? (
                    <>
                      <span className="w-[11px] h-[11px] rounded-full border-2 border-[#F09E5A28]"
                        style={{ borderTopColor: "rgba(240,158,90,0.55)", animation: "spin 0.65s linear infinite" }} />
                      Submitting…
                    </>
                  ) : (
                    <><Plus size={12} /> Submit Project</>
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

export default CreateProjectPanel;