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
  AlertCircle,
  CheckCircle2,
  XCircle,
  Users,
  Flag,
  Plus,
  UserCheck,
  Loader2,
} from "lucide-react";
import { useCreateProject } from "../../../hook/projects/useCreateProject";
import { useProjectApproval } from "../../../hook/projects/useProjectApproval";
import { useProjectData } from "../../../hook/projects/useProjectData";

type Props = { open: boolean; onClose: () => void };
type Step = 1 | 2 | 3 | 4;
type Tab = "CREATE" | "REQUESTS";
type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

/* normalise any API item so SearchDropdown can use it */
function normalise<T extends { _id?: any; id?: any; name: string }>(
  arr: T[],
): (T & { id: string })[] {
  return arr.map((item) => ({
    ...item,
    id: (item._id ?? item.id)?.toString() ?? "",
  }));
}

const PRIORITY_CONFIG: Record<
  Priority,
  {
    label: string;
    color: string;
    bg: string;
    border: string;
    icon: string;
  }
> = {
  LOW: {
    label: "Low",
    color: "rgba(115,210,159,0.72)",
    bg: "rgba(115,210,159,0.07)",
    border: "rgba(115,210,159,0.18)",
    icon: "▽",
  },
  MEDIUM: {
    label: "Medium",
    color: "rgba(109,178,248,0.72)",
    bg: "rgba(109,178,248,0.07)",
    border: "rgba(109,178,248,0.18)",
    icon: "◈",
  },
  HIGH: {
    label: "High",
    color: "rgba(240,158,90,0.78)",
    bg: "rgba(240,158,90,0.07)",
    border: "rgba(240,158,90,0.18)",
    icon: "▲",
  },
  CRITICAL: {
    label: "Critical",
    color: "rgba(220,100,100,0.78)",
    bg: "rgba(220,100,100,0.07)",
    border: "rgba(220,100,100,0.18)",
    icon: "⚠",
  },
};

const STEP_LABELS: Record<Step, string> = {
  1: "Basics",
  2: "Timeline & Priority",
  3: "Project Head",
  4: "Assignment",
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
function avatarColor(name: string) {
  let n = 0;
  for (let i = 0; i < name.length; i++) n += name.charCodeAt(i);
  return AV[n % AV.length];
}

/* ── Label ── */
function Label({
  text,
  optional,
  required,
}: {
  text: string;
  optional?: boolean;
  required?: boolean;
}) {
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
      {required && (
        <span
          className="text-[9.5px]"
          style={{ color: "rgba(240,158,90,0.65)" }}
        >
          *
        </span>
      )}
    </div>
  );
}

/* ── Step dots top-left ── */
function StepDots({ step }: { step: Step }) {
  return (
    <div className="flex items-center gap-0">
      {([1, 2, 3, 4] as Step[]).map((s, i) => (
        <div key={s} className="flex items-center">
          <div className="flex items-center gap-1">
            <div
              className="rounded-full transition-all duration-[200ms]"
              style={{
                width: s === step ? 18 : 5,
                height: 5,
                background:
                  s === step
                    ? "rgba(109,178,248,0.52)"
                    : s < step
                      ? "rgba(109,178,248,0.22)"
                      : "#242220",
              }}
            />
            {s === step && (
              <span className="text-[9.5px] font-medium text-[#4A6A80]">
                {STEP_LABELS[s]}
              </span>
            )}
          </div>
          {i < 3 && (
            <div
              className="w-4 h-[1px] mx-1 rounded-full transition-colors duration-[200ms]"
              style={{
                background: s < step ? "rgba(109,178,248,0.18)" : "#1E1E1C",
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
  renderItem?: (item: T, sel: boolean) => React.ReactNode;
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
            <span className="text-[#C8C3BC] font-medium truncate">
              {value.name}
            </span>
          )
        ) : (
          <span className="text-[#38352F]">
            {loading ? (
              <span className="flex items-center gap-1.5">
                <Loader2 size={10} className="animate-spin text-[#46433F]" />{" "}
                Loading…
              </span>
            ) : (
              placeholder
            )}
          </span>
        )}
        <ChevronDown
          size={12}
          className="text-[#46433F] flex-shrink-0 ml-2 transition-transform duration-[160ms]"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0)" }}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+5px)] z-[60] rounded-[11px] border border-[#242220] bg-[#181816] shadow-[0px_8px_24px_rgba(0,0,0,0.55)] overflow-hidden">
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
            {loading && (
              <div className="flex justify-center py-5">
                <Loader2 size={14} className="animate-spin text-[#46433F]" />
              </div>
            )}
            {!loading && filtered.length === 0 && (
              <p className="text-[11.5px] text-[#38352F] text-center py-4">
                Nothing found.
              </p>
            )}
            {!loading &&
              filtered.map((item) => {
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
                className="w-full h-[28px] rounded-[6px] text-[11px] text-[#46433F] hover:bg-[#1E1E1C] hover:text-[#7A7570] flex items-center justify-center gap-1 transition-colors duration-[100ms]"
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

/* ── Shared nav buttons ── */
function ContinueBtn({
  onClick,
  disabled,
  label = "Continue",
}: {
  onClick: () => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex-1 h-[44px] rounded-[11px] text-[12.5px] font-semibold flex items-center justify-center gap-1.5 transition-all duration-[160ms] disabled:opacity-40"
      style={{
        background: "rgba(109,178,248,0.08)",
        color: "rgba(109,178,248,0.65)",
        border: "1px solid rgba(109,178,248,0.18)",
      }}
      onMouseEnter={(e) => {
        if (!disabled)
          e.currentTarget.style.background = "rgba(109,178,248,0.13)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "rgba(109,178,248,0.08)";
      }}
    >
      {label} <ChevronRight size={13} />
    </button>
  );
}
function BackBtn({
  onClick,
  disabled,
}: {
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex-1 h-[44px] rounded-[11px] text-[12.5px] font-medium flex items-center justify-center gap-1.5 border border-[#242220] text-[#5A5650] hover:bg-[#1C1C1A] hover:text-[#B0ABA4] hover:border-[#2C2A28] transition-all duration-[160ms] disabled:opacity-40"
    >
      <ChevronLeft size={13} /> Back
    </button>
  );
}

/* ── Main panel ── */
function CreateProjectPanel({ open, onClose }: Props) {
  const [tab, setTab] = useState<Tab>("CREATE");
  const [step, setStep] = useState<Step>(1);
  const [dir, setDir] = useState<1 | -1>(1);

  /* form */
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [head, setHead] = useState<any>(null);
  const [department, setDepartment] = useState<any>(null);
  const [team, setTeam] = useState<any>(null);
  const [fieldError, setFieldError] = useState("");
  const [submitError, setSubmitError] = useState("");

  /* hooks */
  const { createProject, loading: creating } = useCreateProject();
  const {
    projects,
    loading: approvalLoading,
    approveProject,
    rejectProject,
  } = useProjectApproval();
  const {
    departments: rawDepts,
    teams: rawTeams,
    projectHeads: rawHeads,
    loading: dataLoading,
  } = useProjectData();

  /* normalised lists for SearchDropdown */
  const departments = useMemo(() => normalise(rawDepts), [rawDepts]);
  const allTeams = useMemo(() => normalise(rawTeams), [rawTeams]);
  const projectHeads = useMemo(() => normalise(rawHeads), [rawHeads]);

  /* teams filtered by selected department */
  const filteredTeams = useMemo(
    () =>
      department
        ? allTeams.filter(
            (t: any) =>
              t.departmentId?.toString() ===
              (department._id ?? department.id)?.toString(),
          )
        : allTeams,
    [allTeams, department],
  );

  const panelRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const tagRef = useRef<HTMLInputElement>(null);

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

  /* tag input */
  function handleTagKey(e: KeyboardEvent<HTMLInputElement>) {
    if ((e.key === "Enter" || e.key === ",") && tagInput.trim()) {
      e.preventDefault();
      const clean = tagInput.replace(",", "").trim();
      if (clean && !tags.includes(clean)) setTags((t) => [...t, clean]);
      setTagInput("");
    }
    if (e.key === "Backspace" && tagInput === "" && tags.length) {
      setTags((t) => t.slice(0, -1));
    }
  }
  function removeTag(i: number) {
    setTags((t) => t.filter((_, idx) => idx !== i));
  }

  /* validation */
  function v1() {
    if (!title.trim()) return "Project title is required.";
    return "";
  }
  function v3() {
    if (!head) return "Please assign a project head — this field is required.";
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
        tags,
        ownerId: (head?._id ?? head?.id)?.toString() || undefined,
        departmentId: (department?._id ?? department?.id)?.toString() || null,
        teamIds: team ? [(team._id ?? team.id)?.toString()] : [],
      });
      handleClose();
    } catch (err: any) {
      setSubmitError(
        err?.response?.data?.message || "Failed to launch project.",
      );
    }
  }

  const pc = PRIORITY_CONFIG[priority];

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
        input[type="date"]::-webkit-calendar-picker-indicator{filter:invert(0.28) sepia(0.05);}
      `}</style>

      <div
        ref={panelRef}
        style={{ animation: "panelIn 0.16s ease-out" }}
        className="
          absolute top-[46px] right-0 z-[200]
          w-[460px]
          max-h-[calc(100vh-100px)]
          rounded-[16px]
          border border-[#242220]
          bg-[#181816]
          shadow-[0px_14px_40px_rgba(0,0,0,0.55)]
          flex flex-col
          overflow-hidden
        "
      >
        {/* ── HEADER ── */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#1E1E1C] flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-[30px] h-[30px] rounded-[9px] bg-[#1C1C1A] border border-[#242220] flex items-center justify-center">
              <FolderKanban size={14} className="text-[#46433F]" />
            </div>
            <div>
              <p className="text-[13.5px] font-semibold text-[#D8D4CE] leading-tight">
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
            className="w-[28px] h-[28px] rounded-[8px] flex items-center justify-center text-[#38352F] bg-[#1C1C1A] border border-[#242220] hover:text-[#B0ABA4] hover:border-[#2C2A28] transition-all duration-[160ms]"
          >
            <X size={13} />
          </button>
        </div>

        {/* ── TABS ── */}
        <div className="px-5 pt-3.5 pb-0 flex-shrink-0">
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
                      color: tab === t ? "rgba(109,178,248,0.55)" : "#38352F",
                    }}
                  />
                ) : (
                  <FolderKanban
                    size={10}
                    style={{
                      color: tab === t ? "rgba(109,178,248,0.55)" : "#38352F",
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
        <div className="flex-1 min-h-0 overflow-y-auto cproj-s px-5 py-4">
          {/* ══ CREATE TAB ══ */}
          {tab === "CREATE" && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <StepDots step={step} />
                <span className="text-[10px] text-[#38352F]">{step} / 4</span>
              </div>

              {/* ── STEP 1: Basics ── */}
              {step === 1 && (
                <div
                  key="s1"
                  style={{
                    animation: `${dir === 1 ? "slideR" : "slideL"} 0.16s ease-out`,
                  }}
                  className="flex flex-col gap-3.5"
                >
                  <div>
                    <Label text="Project Title" required />
                    <input
                      ref={titleRef}
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                        setFieldError("");
                      }}
                      placeholder="e.g. AI Workforce Expansion"
                      className="w-full h-[42px] px-3 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12.5px] text-[#D8D4CE] placeholder:text-[#2E2C2A] outline-none focus:border-[#343230] transition-colors duration-[160ms]"
                    />
                  </div>

                  <div>
                    <Label text="Strategic Goal" optional />
                    <textarea
                      value={description}
                      onChange={(e) =>
                        setDescription(e.target.value.slice(0, 300))
                      }
                      placeholder="Describe the long-term vision and execution plan…"
                      rows={3}
                      className="w-full px-3 py-2.5 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12.5px] text-[#D8D4CE] placeholder:text-[#2E2C2A] resize-none outline-none focus:border-[#343230] transition-colors duration-[160ms] leading-relaxed"
                    />
                    <p className="text-[10px] text-[#38352F] text-right mt-0.5">
                      {description.length} / 300
                    </p>
                  </div>

                  <div>
                    <Label text="Tags" optional />
                    <div
                      className="flex flex-wrap gap-1.5 px-3 py-2 rounded-[10px] border border-[#242220] bg-[#1C1C1A] min-h-[42px] items-center cursor-text"
                      onClick={() => tagRef.current?.focus()}
                    >
                      {tags.map((tag, i) => (
                        <span
                          key={i}
                          className="flex items-center gap-1 px-2 py-0.5 rounded-[6px] text-[11px]"
                          style={{
                            background: "rgba(109,178,248,0.07)",
                            border: "1px solid rgba(109,178,248,0.16)",
                            color: "rgba(109,178,248,0.62)",
                          }}
                        >
                          {tag}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeTag(i);
                            }}
                            className="text-[12px] leading-none hover:opacity-100 opacity-60 transition-opacity"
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
                        className="border-none outline-none bg-transparent text-[12px] text-[#D8D4CE] placeholder:text-[#38352F] min-w-[100px]"
                      />
                    </div>
                  </div>

                  {fieldError && (
                    <p className="text-[11px] text-[#A07060]">{fieldError}</p>
                  )}

                  <ContinueBtn
                    onClick={() => {
                      const e = v1();
                      if (e) {
                        setFieldError(e);
                        return;
                      }
                      goTo(2);
                    }}
                  />
                </div>
              )}

              {/* ── STEP 2: Timeline + Priority ── */}
              {step === 2 && (
                <div
                  key="s2"
                  style={{
                    animation: `${dir === 1 ? "slideR" : "slideL"} 0.16s ease-out`,
                  }}
                  className="flex flex-col gap-3.5"
                >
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
                          onChange={(e) => setStartDate(e.target.value)}
                          style={{ colorScheme: "dark" }}
                          className="w-full h-[42px] pl-8 pr-2 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12px] text-[#D8D4CE] outline-none focus:border-[#343230] transition-colors duration-[160ms]"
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
                          onChange={(e) => setEndDate(e.target.value)}
                          style={{ colorScheme: "dark" }}
                          className="w-full h-[42px] pl-8 pr-2 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12px] text-[#D8D4CE] outline-none focus:border-[#343230] transition-colors duration-[160ms]"
                        />
                      </div>
                    </div>
                  </div>

                  {startDate && endDate && endDate >= startDate && (
                    <div
                      className="flex items-center gap-1.5 px-2.5 py-2 rounded-[8px]"
                      style={{
                        background: "rgba(109,178,248,0.05)",
                        border: "1px solid rgba(109,178,248,0.12)",
                      }}
                    >
                      <Calendar
                        size={10}
                        style={{ color: "rgba(109,178,248,0.42)" }}
                      />
                      <p
                        className="text-[10.5px]"
                        style={{ color: "rgba(109,178,248,0.48)" }}
                      >
                        {Math.ceil(
                          (new Date(endDate).getTime() -
                            new Date(startDate).getTime()) /
                            86400000,
                        )}{" "}
                        days duration
                      </p>
                    </div>
                  )}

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
                          className="h-[36px] rounded-[9px] text-[11px] font-medium flex items-center justify-center gap-1 transition-all duration-[150ms]"
                          style={{
                            background:
                              priority === key
                                ? cfg.bg
                                : "rgba(255,255,255,0.02)",
                            border: `1px solid ${priority === key ? cfg.border : "#242220"}`,
                            color: priority === key ? cfg.color : "#5A5650",
                          }}
                        >
                          <span className="text-[9px]">{cfg.icon}</span>
                          {cfg.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <BackBtn onClick={() => goTo(1)} />
                    <ContinueBtn onClick={() => goTo(3)} />
                  </div>
                </div>
              )}

              {/* ── STEP 3: Project Head (required) ── */}
              {step === 3 && (
                <div
                  key="s3"
                  style={{
                    animation: `${dir === 1 ? "slideR" : "slideL"} 0.16s ease-out`,
                  }}
                  className="flex flex-col gap-3.5"
                >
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
                        background: pc.bg,
                        border: `1px solid ${pc.border}`,
                        color: pc.color,
                      }}
                    >
                      <span className="text-[9px]">{pc.icon}</span> {pc.label}
                    </div>
                  </div>

                  <div>
                    <Label text="Head of Project" required />
                    {dataLoading ? (
                      <div className="w-full h-[42px] rounded-[10px] bg-[#1C1C1A] border border-[#242220] flex items-center gap-2 px-3">
                        <Loader2
                          size={12}
                          className="animate-spin text-[#46433F]"
                        />
                        <span className="text-[12px] text-[#38352F]">
                          Loading members…
                        </span>
                      </div>
                    ) : (
                      <SearchDropdown
                        items={projectHeads}
                        value={head}
                        onChange={setHead}
                        placeholder="Search and assign a project head"
                        renderSelected={(item: any) => (
                          <div className="flex items-center gap-2">
                            <div
                              className="w-[22px] h-[22px] rounded-full flex items-center justify-center text-[8.5px] font-bold flex-shrink-0"
                              style={{
                                background: `${avatarColor(item.name)}18`,
                                border: `1px solid ${avatarColor(item.name)}28`,
                                color: `${avatarColor(item.name)}CC`,
                              }}
                            >
                              {getInitials(item.name)}
                            </div>
                            <span className="text-[12.5px] font-medium text-[#C8C3BC] truncate">
                              {item.name}
                            </span>
                            <span className="text-[10.5px] text-[#46433F] truncate hidden sm:block">
                              {item.email}
                            </span>
                          </div>
                        )}
                        renderItem={(item: any, sel: boolean) => (
                          <div className="flex items-center gap-2.5">
                            <div
                              className="w-[26px] h-[26px] rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0"
                              style={{
                                background: `${avatarColor(item.name)}18`,
                                border: `1px solid ${avatarColor(item.name)}28`,
                                color: `${avatarColor(item.name)}CC`,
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
                                {item.role} · {item.email}
                              </p>
                            </div>
                          </div>
                        )}
                      />
                    )}

                    {head && (
                      <div
                        className="flex items-center gap-1.5 mt-2 px-2.5 py-2 rounded-[8px]"
                        style={{
                          background: "rgba(109,178,248,0.05)",
                          border: "1px solid rgba(109,178,248,0.12)",
                        }}
                      >
                        <UserCheck
                          size={11}
                          style={{ color: "rgba(109,178,248,0.45)" }}
                        />
                        <p
                          className="text-[11px]"
                          style={{ color: "rgba(109,178,248,0.50)" }}
                        >
                          {head.name} will lead this project
                        </p>
                      </div>
                    )}
                  </div>

                  {fieldError && (
                    <p className="text-[11px] text-[#A07060]">{fieldError}</p>
                  )}

                  <div className="flex gap-2 pt-1">
                    <BackBtn onClick={() => goTo(2)} />
                    <ContinueBtn
                      onClick={() => {
                        const e = v3();
                        if (e) {
                          setFieldError(e);
                          return;
                        }
                        goTo(4);
                      }}
                    />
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
                  className="flex flex-col gap-3.5"
                >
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
                        background: pc.bg,
                        border: `1px solid ${pc.border}`,
                        color: pc.color,
                      }}
                    >
                      <span className="text-[9px]">{pc.icon}</span> {pc.label}
                    </div>
                    {head && (
                      <div
                        className="flex items-center gap-1.5 px-2 py-1 rounded-[6px] text-[10px]"
                        style={{
                          background: `${avatarColor(head.name)}10`,
                          border: `1px solid ${avatarColor(head.name)}22`,
                          color: `${avatarColor(head.name)}BB`,
                        }}
                      >
                        <div
                          className="w-[12px] h-[12px] rounded-full flex items-center justify-center text-[6px] font-bold"
                          style={{ background: `${avatarColor(head.name)}20` }}
                        >
                          {getInitials(head.name)}
                        </div>
                        {head.name}
                      </div>
                    )}
                  </div>

                  <div>
                    <Label text="Department" optional />
                    <SearchDropdown
                      items={departments}
                      value={department}
                      onChange={(d) => {
                        setDepartment(d);
                        setTeam(null);
                      }}
                      placeholder="Assign to a department"
                      loading={dataLoading}
                      renderSelected={(item: any) => (
                        <div className="flex items-center gap-2">
                          <span
                            className="text-[13px]"
                            style={{ color: "#8A847D" }}
                          >
                            ◈
                          </span>
                          <span className="text-[12.5px] font-medium text-[#C8C3BC] truncate">
                            {item.name}
                          </span>
                        </div>
                      )}
                      renderItem={(item: any, sel: boolean) => (
                        <span style={{ color: sel ? "#C8C3BC" : "#8A847D" }}>
                          {item.name}
                        </span>
                      )}
                    />
                  </div>

                  <div>
                    <Label text="Team" optional />
                    <SearchDropdown
                      items={filteredTeams}
                      value={team}
                      onChange={setTeam}
                      placeholder={
                        department
                          ? `Teams in ${department.name}`
                          : "Select a team"
                      }
                      loading={dataLoading}
                      renderSelected={(item: any) => (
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
                      renderItem={(item: any, sel: boolean) => (
                        <span style={{ color: sel ? "#C8C3BC" : "#8A847D" }}>
                          {item.name}
                        </span>
                      )}
                    />
                    {department && (
                      <p className="text-[10px] text-[#38352F] mt-1">
                        Showing {filteredTeams.length} team
                        {filteredTeams.length !== 1 ? "s" : ""} in{" "}
                        {department.name}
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
                    <BackBtn onClick={() => goTo(3)} disabled={creating} />
                    <button
                      type="button"
                      onClick={handleCreate}
                      disabled={creating}
                      className="flex-1 h-[44px] rounded-[11px] text-[12.5px] font-semibold flex items-center justify-center gap-2 transition-all duration-[160ms] disabled:opacity-45"
                      style={{
                        background: "rgba(240,158,90,0.08)",
                        color: "rgba(240,158,90,0.68)",
                        border: "1px solid rgba(240,158,90,0.18)",
                      }}
                      onMouseEnter={(e) => {
                        if (!creating)
                          e.currentTarget.style.background =
                            "rgba(240,158,90,0.13)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background =
                          "rgba(240,158,90,0.08)";
                      }}
                    >
                      {creating ? (
                        <>
                          <span
                            className="w-[12px] h-[12px] rounded-full border-2 border-[#F09E5A22]"
                            style={{
                              borderTopColor: "rgba(240,158,90,0.55)",
                              animation: "spin 0.65s linear infinite",
                            }}
                          />
                          Launching…
                        </>
                      ) : (
                        <>
                          <Plus size={13} /> Launch Project
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ══ REQUESTS TAB ══ */}
          {tab === "REQUESTS" && (
            <div className="flex flex-col gap-2.5">
              {approvalLoading && (
                <div className="flex justify-center py-10">
                  <Loader2 size={18} className="animate-spin text-[#46433F]" />
                </div>
              )}

              {!approvalLoading && (!projects || projects.length === 0) && (
                <div
                  className="flex flex-col items-center justify-center py-14 rounded-[12px]"
                  style={{ background: "#1A1918", border: "1px solid #222020" }}
                >
                  <div
                    className="w-[38px] h-[38px] rounded-[11px] flex items-center justify-center mb-3"
                    style={{
                      background: "rgba(109,178,248,0.06)",
                      border: "1px solid rgba(109,178,248,0.12)",
                    }}
                  >
                    <FolderKanban
                      size={16}
                      style={{ color: "rgba(109,178,248,0.35)" }}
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

              {!approvalLoading &&
                projects?.map((project: any) => (
                  <div
                    key={project.id}
                    className="rounded-[12px] border border-[#242220] bg-[#1C1C1A] p-3.5 hover:border-[#2C2A28] hover:bg-[#1E1E1C] transition-colors duration-[160ms]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div
                          className="w-[30px] h-[30px] rounded-[8px] flex items-center justify-center flex-shrink-0 mt-0.5"
                          style={{
                            background: "rgba(109,178,248,0.07)",
                            border: "1px solid rgba(109,178,248,0.14)",
                          }}
                        >
                          <FolderKanban
                            size={13}
                            style={{ color: "rgba(109,178,248,0.50)" }}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-semibold text-[#D0CBC4] truncate">
                            {project.title}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                            {project.priority && (
                              <span
                                className="text-[9.5px] font-semibold px-1.5 py-0.5 rounded-[5px]"
                                style={{
                                  background:
                                    PRIORITY_CONFIG[
                                      project.priority as Priority
                                    ]?.bg ?? "transparent",
                                  color:
                                    PRIORITY_CONFIG[
                                      project.priority as Priority
                                    ]?.color ?? "#8A847D",
                                  border: `1px solid ${PRIORITY_CONFIG[project.priority as Priority]?.border ?? "#242220"}`,
                                }}
                              >
                                {project.priority}
                              </span>
                            )}
                            {project.createdByUserId?.name && (
                              <span className="text-[10.5px] text-[#46433F]">
                                by {project.createdByUserId.name}
                              </span>
                            )}
                            {project.createdAt && (
                              <>
                                <span className="w-[2px] h-[2px] rounded-full bg-[#38352F]" />
                                <span className="text-[10.5px] text-[#38352F]">
                                  {new Date(
                                    project.createdAt,
                                  ).toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                  })}
                                </span>
                              </>
                            )}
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
