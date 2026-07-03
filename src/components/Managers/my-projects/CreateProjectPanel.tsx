"use client";

import React, {
  useState,
  useRef,
  useEffect,
  useMemo,
  KeyboardEvent,
} from "react";
import {
  X,
  FolderKanban,
  ChevronLeft,
  ChevronRight,
  Search,
  Check,
  ChevronDown,
  Calendar,
  Users,
  UserCheck,
  Plus,
  AlertCircle,
  Tag,
} from "lucide-react";
import { useCreateProject } from "../../../hook/projects/useCreateProject";
import { useProjectData } from "../../../hook/projects/useProjectData";

type Props = { open: boolean; onClose: () => void };
type Step = 1 | 2 | 3;
type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

/* ── priority config ── */
const PC: Record<
  Priority,
  { label: string; color: string; bg: string; border: string; dot: string }
> = {
  LOW: {
    label: "Low",
    dot: "#73D29F",
    color: "rgba(115,210,159,0.65)",
    bg: "rgba(115,210,159,0.06)",
    border: "rgba(115,210,159,0.16)",
  },
  MEDIUM: {
    label: "Medium",
    dot: "#6DB2F8",
    color: "rgba(109,178,248,0.65)",
    bg: "rgba(109,178,248,0.06)",
    border: "rgba(109,178,248,0.16)",
  },
  HIGH: {
    label: "High",
    dot: "#F0A050",
    color: "rgba(240,160,80,0.70)",
    bg: "rgba(240,160,80,0.06)",
    border: "rgba(240,160,80,0.16)",
  },
  CRITICAL: {
    label: "Critical",
    dot: "#E07070",
    color: "rgba(220,110,110,0.70)",
    bg: "rgba(220,110,110,0.06)",
    border: "rgba(220,110,110,0.16)",
  },
};

/* ── dept icon map ── */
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
function deptMeta(name: string) {
  const k = (name ?? "").toLowerCase().split(" ")[0];
  return DEPT_ICONS[k] ?? { icon: "◈", color: "#8A847D" };
}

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
const AV = ["#6DB2F8", "#B996FF", "#73D29F", "#F0B85A", "#E87878", "#D9B26C"];
function av(name: string) {
  let n = 0;
  for (let i = 0; i < name.length; i++) n += name.charCodeAt(i);
  return AV[n % AV.length];
}

/* ── label ── */
function Label({ text, optional }: { text: string; optional?: boolean }) {
  return (
    <div className="flex items-center gap-2 mb-1.5">
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.07em] text-[#4E4A46]">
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

/* ── step dots ── */
function StepDots({ step }: { step: Step }) {
  const labels: Record<Step, string> = {
    1: "Basics",
    2: "Timeline",
    3: "Assignment",
  };
  return (
    <div className="flex items-center gap-0">
      {([1, 2, 3] as Step[]).map((s, i) => (
        <div key={s} className="flex items-center">
          <div className="flex items-center gap-1">
            <div
              className="rounded-full transition-all duration-200"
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
              <span className="text-[9.5px] font-medium text-[#4A6A80]">
                {labels[s]}
              </span>
            )}
          </div>
          {i < 2 && (
            <div
              className="w-4 h-[1px] mx-1 rounded-full transition-colors duration-200"
              style={{
                background: s < step ? "rgba(109,178,248,0.16)" : "#1E1E1C",
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

/* ── searchable generic dropdown ── */
function SearchDrop<T extends { _id?: string; id?: string; name: string }>({
  items,
  value,
  onChange,
  placeholder,
  renderItem,
  renderSelected,
  loading: loadingItems,
}: {
  items: T[];
  value: T | null;
  onChange: (v: T | null) => void;
  placeholder: string;
  renderItem?: (item: T, sel: boolean) => React.ReactNode;
  renderSelected?: (item: T) => React.ReactNode;
  loading?: boolean;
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

  const key = (i: T) => i._id ?? i.id ?? i.name;
  const vkey = value ? key(value) : null;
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
            <span className="text-[#C8C3BC] font-medium truncate">
              {value.name}
            </span>
          )
        ) : (
          <span className="text-[#38352F]">
            {loadingItems ? "Loading…" : placeholder}
          </span>
        )}
        <ChevronDown
          size={12}
          className="text-[#46433F] flex-shrink-0 ml-2 transition-transform duration-[160ms]"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0)" }}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-[60] rounded-[11px] border border-[#242220] bg-[#181816] shadow-[0px_8px_22px_rgba(0,0,0,0.52)] overflow-hidden">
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
                className="w-full h-[30px] pl-7 pr-2.5 rounded-[7px] bg-[#1E1E1C] border border-transparent text-[12px] text-[#D8D4CE] placeholder:text-[#38352F] outline-none focus:border-[#2C2A28] transition-colors"
              />
            </div>
          </div>
          <div
            className="max-h-[180px] overflow-y-auto py-1"
            style={{
              scrollbarWidth: "thin",
              scrollbarColor: "#242220 transparent",
            }}
          >
            {loadingItems && (
              <div className="flex justify-center py-5">
                <span
                  className="w-[13px] h-[13px] rounded-full border-2 border-[#242220]"
                  style={{
                    borderTopColor: "rgba(109,178,248,0.40)",
                    animation: "spin 0.65s linear infinite",
                  }}
                />
              </div>
            )}
            {!loadingItems && filtered.length === 0 && (
              <p className="text-[11.5px] text-[#38352F] text-center py-4">
                Nothing found.
              </p>
            )}
            {!loadingItems &&
              filtered.map((item) => {
                const sel = vkey === key(item);
                return (
                  <button
                    key={key(item)}
                    type="button"
                    onClick={() => {
                      onChange(sel ? null : item);
                      setOpen(false);
                      setQuery("");
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 text-[12px] text-left transition-colors"
                    style={{ background: sel ? "#1E1E1C" : "transparent" }}
                    onMouseEnter={(e) => {
                      if (!sel) e.currentTarget.style.background = "#1C1C1A";
                    }}
                    onMouseLeave={(e) => {
                      if (!sel)
                        e.currentTarget.style.background = "transparent";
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
                        style={{
                          color: "rgba(109,178,248,0.55)",
                          flexShrink: 0,
                        }}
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
                className="w-full h-[26px] rounded-[6px] text-[10.5px] text-[#46433F] hover:bg-[#1E1E1C] hover:text-[#7A7570] flex items-center justify-center gap-1 transition-colors"
              >
                <X size={9} /> Clear
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ── main ── */
function CreateProjectPanel({ open, onClose }: Props) {
  const [step, setStep] = useState<Step>(1);
  const [dir, setDir] = useState<1 | -1>(1);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [department, setDepartment] = useState<any>(null);
  const [team, setTeam] = useState<any>(null);
  const [fieldError, setFieldError] = useState("");
  const [submitError, setSubmitError] = useState("");

  const { createProject, loading } = useCreateProject();
  const {
    departments,
    teams,
    members,
    loading: dataLoading,
  } = useProjectData();

  const panelRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const tagRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && step === 1) setTimeout(() => titleRef.current?.focus(), 100);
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
    function h(e: globalThis.KeyboardEvent) {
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
      setTags([]);
      setTagInput("");
      setStartDate("");
      setEndDate("");
      setPriority("MEDIUM");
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

  function handleTagKey(e: KeyboardEvent<HTMLInputElement>) {
    if ((e.key === "Enter" || e.key === ",") && tagInput.trim()) {
      e.preventDefault();
      const clean = tagInput.replace(",", "").trim();
      if (clean && !tags.includes(clean)) setTags((t) => [...t, clean]);
      setTagInput("");
    }
    if (e.key === "Backspace" && tagInput === "" && tags.length)
      setTags((t) => t.slice(0, -1));
  }

  /* filter teams by selected dept */
  const filteredTeams = useMemo(() => {
    if (!department) return teams;
    return teams.filter((t: any) => {
      const dId = t.departmentId?._id ?? t.departmentId;
      return dId?.toString() === department._id?.toString();
    });
  }, [teams, department]);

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
        departmentId: department?._id ?? null,
        teamIds: team ? [team._id] : [],
      });
      handleClose();
    } catch (err: any) {
      setSubmitError(
        err?.response?.data?.message || "Failed to submit project.",
      );
    }
  }

  if (!open) return null;

  const pc = PC[priority];

  return (
    <>
      <style>{`
        @keyframes panelIn { from{opacity:0;transform:translateY(-6px) scale(0.988);}to{opacity:1;transform:translateY(0) scale(1);} }
        @keyframes slideR  { from{opacity:0;transform:translateX(14px);}to{opacity:1;transform:translateX(0);} }
        @keyframes slideL  { from{opacity:0;transform:translateX(-14px);}to{opacity:1;transform:translateX(0);} }
        @keyframes spin    { to{transform:rotate(360deg);} }
        .cproj::-webkit-scrollbar{width:3px;}
        .cproj::-webkit-scrollbar-track{background:transparent;}
        .cproj::-webkit-scrollbar-thumb{background:#242220;border-radius:4px;}
        input[type="date"]::-webkit-calendar-picker-indicator{filter:invert(0.28) sepia(0.1);}
      `}</style>

      {/* ── panel anchored below button ── */}
      <div
        ref={panelRef}
        style={{ animation: "panelIn 0.16s ease-out" }}
        className="absolute top-[44px] right-0 z-[200] w-[420px] max-h-[calc(100vh-110px)] rounded-[14px] border border-[#242220] bg-[#181816] shadow-[0px_14px_40px_rgba(0,0,0,0.55)] flex flex-col overflow-hidden"
      >
        {/* ── HEADER ── */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#1E1E1C] flex-shrink-0">
          <div className="flex items-center gap-2.5">
            {/* flat icon badge */}
            <div className="w-[26px] h-[26px] rounded-[7px] bg-[#1E1E1C] border border-[#242220] flex items-center justify-center">
              <FolderKanban size={13} className="text-[#56524C]" />
            </div>
            <div>
              <p className="text-[12.5px] font-semibold text-[#D8D4CE] leading-tight">
                Create Project
              </p>
              <p className="text-[9.5px] text-[#38352F] mt-0.5">
                Submit a project initiative
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-[24px] h-[24px] rounded-[6px] flex items-center justify-center text-[#38352F] bg-[#1C1C1A] border border-[#242220] hover:text-[#B0ABA4] hover:border-[#2C2A28] transition-all duration-[150ms]"
          >
            <X size={11} />
          </button>
        </div>

        {/* ── BODY ── */}
        <div className="flex-1 min-h-0 overflow-y-auto cproj px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <StepDots step={step} />
            <span className="text-[9.5px] text-[#38352F]">{step} / 3</span>
          </div>

          {/* ═══ STEP 1 — Basics ═══ */}
          {step === 1 && (
            <div
              key="s1"
              style={{
                animation: `${dir === 1 ? "slideR" : "slideL"} 0.16s ease-out`,
              }}
              className="flex flex-col gap-3"
            >
              {/* you are head strip */}
              <div
                className="flex items-center gap-2.5 px-3 py-2 rounded-[8px]"
                style={{ background: "#1C1C1A", border: "1px solid #242220" }}
              >
                <div className="w-[24px] h-[24px] flex-shrink-0 rounded-[6px] bg-[#1E1E1C] border border-[#242220] flex items-center justify-center">
                  <UserCheck size={11} className="text-[#56524C]" />
                </div>
                <p className="text-[11px] text-[#56524C] leading-tight">
                  You are set as the{" "}
                  <span className="text-[#7A9AAE] font-medium">
                    project head
                  </span>{" "}
                  for this submission
                </p>
              </div>

              {/* title */}
              <div>
                <Label text="Project Name" />
                <input
                  ref={titleRef}
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setFieldError("");
                  }}
                  placeholder="e.g. Workforce Mobile App"
                  className="w-full h-[40px] px-3 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12.5px] text-[#D8D4CE] placeholder:text-[#2E2C2A] outline-none focus:border-[#343230] transition-colors"
                />
              </div>

              {/* description */}
              <div>
                <Label text="Description" optional />
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value.slice(0, 280))}
                  placeholder="What is this project about?"
                  rows={3}
                  className="w-full px-3 py-2.5 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12.5px] text-[#D8D4CE] placeholder:text-[#2E2C2A] resize-none outline-none focus:border-[#343230] transition-colors leading-relaxed"
                />
                <p className="text-[9.5px] text-[#38352F] text-right mt-0.5">
                  {description.length} / 280
                </p>
              </div>

              {/* tags */}
              <div>
                <Label text="Tags" optional />
                <div
                  className="flex flex-wrap gap-1.5 px-3 py-2 rounded-[10px] border border-[#242220] bg-[#1C1C1A] min-h-[40px] items-center cursor-text transition-colors"
                  onClick={() => tagRef.current?.focus()}
                >
                  {tags.map((tag, i) => (
                    <span
                      key={i}
                      className="flex items-center gap-1 px-2 py-0.5 rounded-[5px] text-[10.5px]"
                      style={{
                        background: "rgba(109,178,248,0.06)",
                        border: "1px solid rgba(109,178,248,0.14)",
                        color: "rgba(109,178,248,0.58)",
                      }}
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setTags((t) => t.filter((_, idx) => idx !== i));
                        }}
                        className="text-[12px] leading-none hover:text-[rgba(109,178,248,0.90)] transition-colors"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <input
                    ref={tagRef}
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleTagKey}
                    placeholder={
                      tags.length === 0 ? "mobile, ai… press Enter" : ""
                    }
                    className="border-none outline-none bg-transparent text-[12px] text-[#D8D4CE] placeholder:text-[#38352F] min-w-[80px]"
                  />
                </div>
              </div>

              {fieldError && (
                <p className="text-[10.5px] text-[#A07060]">{fieldError}</p>
              )}

              <button
                type="button"
                onClick={() => {
                  if (!title.trim()) {
                    setFieldError("Project name is required.");
                    return;
                  }
                  goTo(2);
                }}
                className="w-full h-[36px] rounded-[10px] text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-all duration-[160ms] mt-1"
                style={{
                  background: "rgba(109,178,248,0.07)",
                  color: "rgba(109,178,248,0.58)",
                  border: "1px solid rgba(109,178,248,0.15)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(109,178,248,0.12)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(109,178,248,0.07)";
                }}
              >
                Continue <ChevronRight size={12} />
              </button>
            </div>
          )}

          {/* ═══ STEP 2 — Timeline & Priority ═══ */}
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
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-[7px]"
                style={{ background: "#1C1C1A", border: "1px solid #242220" }}
              >
                <FolderKanban size={10} className="text-[#46433F]" />
                <p className="text-[11px] text-[#7A7570] truncate">{title}</p>
              </div>

              {/* dates */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label text="Start Date" optional />
                  <div className="relative">
                    <Calendar
                      size={11}
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#46433F] pointer-events-none"
                    />
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => {
                        setStartDate(e.target.value);
                        setFieldError("");
                      }}
                      style={{ colorScheme: "dark" }}
                      className="w-full h-[40px] pl-7 pr-2 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12px] text-[#D8D4CE] outline-none focus:border-[#343230] transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <Label text="Deadline" optional />
                  <div className="relative">
                    <Calendar
                      size={11}
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#46433F] pointer-events-none"
                    />
                    <input
                      type="date"
                      value={endDate}
                      min={startDate}
                      onChange={(e) => {
                        setEndDate(e.target.value);
                        setFieldError("");
                      }}
                      style={{ colorScheme: "dark" }}
                      className="w-full h-[40px] pl-7 pr-2 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12px] text-[#D8D4CE] outline-none focus:border-[#343230] transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* duration chip */}
              {startDate && endDate && endDate >= startDate && (
                <div
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[7px]"
                  style={{
                    background: "rgba(109,178,248,0.04)",
                    border: "1px solid rgba(109,178,248,0.10)",
                  }}
                >
                  <Calendar
                    size={10}
                    style={{ color: "rgba(109,178,248,0.38)" }}
                  />
                  <p
                    className="text-[10.5px]"
                    style={{ color: "rgba(109,178,248,0.45)" }}
                  >
                    {Math.ceil(
                      (new Date(endDate).getTime() -
                        new Date(startDate).getTime()) /
                        86400000,
                    )}{" "}
                    days
                  </p>
                </div>
              )}

              {/* priority */}
              <div>
                <Label text="Priority" />
                <div className="grid grid-cols-4 gap-1.5">
                  {(Object.entries(PC) as [Priority, typeof pc][]).map(
                    ([key, cfg]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setPriority(key)}
                        className="h-[34px] rounded-[8px] text-[11px] font-medium flex items-center justify-center gap-1 transition-all duration-[140ms]"
                        style={{
                          background:
                            priority === key
                              ? cfg.bg
                              : "rgba(255,255,255,0.018)",
                          border: `1px solid ${priority === key ? cfg.border : "#242220"}`,
                          color: priority === key ? cfg.color : "#5A5650",
                        }}
                      >
                        <span
                          className="w-[5px] h-[5px] rounded-full flex-shrink-0"
                          style={{
                            background: priority === key ? cfg.dot : "#38352F",
                          }}
                        />
                        {cfg.label}
                      </button>
                    ),
                  )}
                </div>
              </div>

              {/* note for high/critical */}
              {(priority === "HIGH" || priority === "CRITICAL") && (
                <div
                  className="flex items-start gap-2 px-2.5 py-2 rounded-[8px]"
                  style={{
                    background: "rgba(220,110,110,0.05)",
                    border: "1px solid rgba(220,110,110,0.12)",
                  }}
                >
                  <AlertCircle
                    size={11}
                    className="text-[#A06060] flex-shrink-0 mt-0.5"
                  />
                  <p className="text-[10.5px] text-[#8A6060] leading-relaxed">
                    High / Critical priority projects require admin approval
                    before going live.
                  </p>
                </div>
              )}

              {fieldError && (
                <p className="text-[10.5px] text-[#A07060]">{fieldError}</p>
              )}

              <div className="flex gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => goTo(1)}
                  className="flex-1 h-[36px] rounded-[10px] text-[12px] font-medium flex items-center justify-center gap-1.5 border border-[#242220] text-[#5A5650] hover:bg-[#1C1C1A] hover:text-[#B0ABA4] hover:border-[#2C2A28] transition-all duration-[160ms]"
                >
                  <ChevronLeft size={12} /> Back
                </button>
                <button
                  type="button"
                  onClick={() => goTo(3)}
                  className="flex-1 h-[36px] rounded-[10px] text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-all duration-[160ms]"
                  style={{
                    background: "rgba(109,178,248,0.07)",
                    color: "rgba(109,178,248,0.58)",
                    border: "1px solid rgba(109,178,248,0.15)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(109,178,248,0.12)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(109,178,248,0.07)";
                  }}
                >
                  Continue <ChevronRight size={12} />
                </button>
              </div>
            </div>
          )}

          {/* ═══ STEP 3 — Assignment ═══ */}
          {step === 3 && (
            <div
              key="s3"
              style={{
                animation: `${dir === 1 ? "slideR" : "slideL"} 0.16s ease-out`,
              }}
              className="flex flex-col gap-3"
            >
              {/* breadcrumbs */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <div
                  className="flex items-center gap-1 px-2 py-1 rounded-[6px] text-[10px]"
                  style={{
                    background: "#1C1C1A",
                    border: "1px solid #242220",
                    color: "#7A7570",
                  }}
                >
                  <FolderKanban size={9} className="text-[#46433F]" /> {title}
                </div>
                <div
                  className="flex items-center gap-1 px-2 py-1 rounded-[6px] text-[10px]"
                  style={{
                    background: pc.bg,
                    border: `1px solid ${pc.border}`,
                    color: pc.color,
                  }}
                >
                  <span
                    className="w-[4px] h-[4px] rounded-full"
                    style={{ background: pc.dot }}
                  />{" "}
                  {pc.label}
                </div>
              </div>

              {/* department */}
              <div>
                <Label text="Department" optional />
                <SearchDrop
                  items={departments}
                  value={department}
                  onChange={(d) => {
                    setDepartment(d);
                    setTeam(null);
                  }}
                  placeholder="Assign to a department"
                  loading={dataLoading}
                  renderSelected={(item) => {
                    const m = deptMeta(item.name);
                    return (
                      <div className="flex items-center gap-2">
                        <span
                          className="w-[18px] h-[18px] rounded-[5px] flex items-center justify-center text-[9px]"
                          style={{
                            background: `${m.color}15`,
                            color: m.color,
                            border: `1px solid ${m.color}25`,
                          }}
                        >
                          {m.icon}
                        </span>
                        <span className="text-[12.5px] font-medium text-[#C8C3BC] truncate">
                          {item.name}
                        </span>
                      </div>
                    );
                  }}
                  renderItem={(item, sel) => {
                    const m = deptMeta(item.name);
                    return (
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-[18px] h-[18px] rounded-[5px] flex items-center justify-center text-[9px]"
                          style={{
                            background: `${m.color}15`,
                            color: m.color,
                            border: `1px solid ${m.color}22`,
                          }}
                        >
                          {m.icon}
                        </span>
                        <span style={{ color: sel ? "#C8C3BC" : "#8A847D" }}>
                          {item.name}
                        </span>
                      </div>
                    );
                  }}
                />
              </div>

              {/* team */}
              <div>
                <Label text="Team" optional />
                <SearchDrop
                  items={filteredTeams}
                  value={team}
                  onChange={setTeam}
                  placeholder={
                    department ? `Teams in ${department.name}` : "Select a team"
                  }
                  loading={dataLoading}
                  renderSelected={(item) => (
                    <div className="flex items-center gap-2">
                      <Users
                        size={11}
                        className="text-[#46433F] flex-shrink-0"
                      />
                      <span className="text-[12.5px] font-medium text-[#C8C3BC] truncate">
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
                        {(item as any).dept ?? ""}
                      </span>
                    </div>
                  )}
                />
                {department && !dataLoading && (
                  <p className="text-[9.5px] text-[#38352F] mt-1">
                    Showing teams in {department.name}
                  </p>
                )}
              </div>

              {submitError && (
                <div
                  className="flex items-center gap-2 px-2.5 py-2 rounded-[8px]"
                  style={{
                    background: "rgba(180,80,80,0.06)",
                    border: "1px solid rgba(180,80,80,0.14)",
                  }}
                >
                  <AlertCircle
                    size={11}
                    className="text-[#A06060] flex-shrink-0"
                  />
                  <p className="text-[10.5px] text-[#A06060]">{submitError}</p>
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => goTo(2)}
                  disabled={loading}
                  className="flex-1 h-[36px] rounded-[10px] text-[12px] font-medium flex items-center justify-center gap-1.5 border border-[#242220] text-[#5A5650] hover:bg-[#1C1C1A] hover:text-[#B0ABA4] hover:border-[#2C2A28] transition-all duration-[160ms] disabled:opacity-40"
                >
                  <ChevronLeft size={12} /> Back
                </button>
                <button
                  type="button"
                  onClick={handleCreate}
                  disabled={loading}
                  className="flex-1 h-[36px] rounded-[10px] text-[12px] font-semibold flex items-center justify-center gap-2 transition-all duration-[160ms] disabled:opacity-45"
                  style={{
                    background: "rgba(240,158,90,0.07)",
                    color: "rgba(240,158,90,0.62)",
                    border: "1px solid rgba(240,158,90,0.16)",
                  }}
                  onMouseEnter={(e) => {
                    if (!loading)
                      e.currentTarget.style.background =
                        "rgba(240,158,90,0.12)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(240,158,90,0.07)";
                  }}
                >
                  {loading ? (
                    <>
                      <span
                        className="w-[10px] h-[10px] rounded-full border-2 border-[#F09E5A20]"
                        style={{
                          borderTopColor: "rgba(240,158,90,0.50)",
                          animation: "spin 0.65s linear infinite",
                        }}
                      />
                      Submitting…
                    </>
                  ) : (
                    <>
                      <Plus size={11} /> Submit Project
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

export default CreateProjectPanel;
