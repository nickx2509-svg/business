import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  X,
  Mail,
  Briefcase,
  ChevronDown,
  Search,
  Plus,
  Check,
  ChevronLeft,
  ChevronRight,
  Send,
  Clock,
  CheckCircle2,
  Users,
  Building2,
  AlertCircle,
  UserCog,
  User,
} from "lucide-react";
import { useInvites } from "../../../hook/useInvites";

type Props = { open: boolean; onClose: () => void };
type Tab = "SEND" | "PENDING";
type Step = 1 | 2 | 3;
type Role = "EMPLOYEE" | "MANAGER";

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

const STEP_LABELS: Record<Step, string> = {
  1: "Employee Info",
  2: "Role & Assignment",
  3: "Review & Send",
};

function getStatusConfig(status: string) {
  switch (status?.toUpperCase()) {
    case "PENDING":
      return {
        bg: "rgba(109,178,248,0.08)",
        text: "rgba(109,178,248,0.65)",
        border: "rgba(109,178,248,0.18)",
        dot: "rgba(109,178,248,0.65)",
      };
    case "ACCEPTED":
      return {
        bg: "rgba(115,210,159,0.08)",
        text: "rgba(115,210,159,0.65)",
        border: "rgba(115,210,159,0.18)",
        dot: "rgba(115,210,159,0.65)",
      };
    case "EXPIRED":
      return {
        bg: "rgba(220,100,100,0.08)",
        text: "rgba(220,100,100,0.60)",
        border: "rgba(220,100,100,0.18)",
        dot: "rgba(220,100,100,0.60)",
      };
    default:
      return {
        bg: "rgba(109,178,248,0.08)",
        text: "rgba(109,178,248,0.65)",
        border: "rgba(109,178,248,0.18)",
        dot: "rgba(109,178,248,0.65)",
      };
  }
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
      <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#4E4A46]">
        {text}
      </p>
      {optional && (
        <span className="font-sans text-[9.5px] text-[#3A3835] bg-[#1C1C1A] border border-[#242220] px-1.5 py-0.5 rounded-[4px]">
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
                    ? "rgba(109,178,248,0.52)"
                    : s < step
                      ? "rgba(109,178,248,0.22)"
                      : "#242220",
              }}
            />
            {s === step && (
              <span className="font-sans text-[9.5px] font-medium text-[#4A6A80]">
                {STEP_LABELS[s]}
              </span>
            )}
          </div>
          {i < 2 && (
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

/* ── Job title searchable dropdown ── */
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
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(
    () =>
      JOB_TITLE_OPTIONS.filter((o) =>
        o.toLowerCase().includes(query.toLowerCase()),
      ),
    [query],
  );
  const trimmed = query.trim();
  const hasExact = JOB_TITLE_OPTIONS.some(
    (o) => o.toLowerCase() === trimmed.toLowerCase(),
  );
  const showCreate = trimmed.length > 0 && !hasExact;
  const totalRows = filtered.length + (showCreate ? 1 : 0);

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
    if (open) {
      setHighlighted(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);
  useEffect(() => {
    setHighlighted((h) => Math.min(h, Math.max(totalRows - 1, 0)));
  }, [totalRows]);

  function commit(val: string) {
    onChange(val);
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
      if (highlighted < filtered.length && filtered[highlighted])
        commit(filtered[highlighted]);
      else if (showCreate) commit(trimmed);
    } else if (e.key === "Escape") {
      setOpen(false);
      setQuery("");
    }
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full h-[40px] px-3 rounded-[10px] bg-[#1C1C1A] border flex items-center justify-between text-[12.5px] transition-all duration-[160ms]"
        style={{ borderColor: open ? "#343230" : "#242220" }}
      >
        <span
          className="font-sans"
          style={{ color: value ? "#C8C3BC" : "#38352F" }}
        >
          {value || "Select a job title"}
        </span>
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
                onKeyDown={handleKeyDown}
                placeholder="Search job titles…"
                className="font-sans w-full h-[30px] pl-7 pr-2.5 rounded-[7px] bg-[#1E1E1C] border border-transparent text-[12px] text-[#D8D4CE] placeholder:text-[#38352F] outline-none focus:border-[#2C2A28] transition-colors duration-[150ms]"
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
            {filtered.length === 0 && !showCreate && (
              <p className="font-sans text-[11.5px] text-[#38352F] text-center py-4">
                No matching titles.
              </p>
            )}
            {filtered.map((opt, i) => (
              <button
                key={opt}
                type="button"
                onMouseEnter={() => setHighlighted(i)}
                onClick={() => commit(opt)}
                className="w-full flex items-center justify-between gap-2 px-3 py-2 text-[12.5px] text-left transition-colors duration-[120ms]"
                style={{
                  background:
                    i === highlighted
                      ? "#1E1E1C"
                      : opt === value
                        ? "rgba(109,178,248,0.06)"
                        : "transparent",
                  color: opt === value ? "rgba(109,178,248,0.70)" : "#8A847D",
                }}
              >
                <span className="font-sans">{opt}</span>
                {opt === value && (
                  <Check
                    size={10}
                    style={{ color: "rgba(109,178,248,0.60)", flexShrink: 0 }}
                  />
                )}
              </button>
            ))}
            {showCreate && (
              <>
                {filtered.length > 0 && (
                  <div className="h-[1px] bg-[#1E1E1C] my-1 mx-2" />
                )}
                <button
                  type="button"
                  onMouseEnter={() => setHighlighted(filtered.length)}
                  onClick={() => commit(trimmed)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-[12.5px] text-left transition-colors duration-[120ms]"
                  style={{
                    background:
                      highlighted === filtered.length
                        ? "#1E1E1C"
                        : "transparent",
                    color: "rgba(109,178,248,0.60)",
                  }}
                >
                  <Plus size={11} className="flex-shrink-0" />
                  <span className="font-sans truncate">
                    Create{" "}
                    <span className="font-semibold">
                      &ldquo;{trimmed}&rdquo;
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

/* ── Generic search dropdown for dept / team ── */
function SearchDropdown<T extends { _id?: any; id?: any; name: string }>({
  items,
  value,
  onChange,
  placeholder,
  icon,
}: {
  items: T[];
  value: T | null;
  onChange: (v: T | null) => void;
  placeholder: string;
  icon?: React.ReactNode;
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

  const getId = (item: T) => (item._id ?? item.id)?.toString() ?? "";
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
        <div className="flex items-center gap-2 min-w-0">
          {icon && <span className="text-[#46433F] flex-shrink-0">{icon}</span>}
          <span
            className="font-sans truncate"
            style={{ color: value ? "#C8C3BC" : "#38352F" }}
          >
            {value ? value.name : placeholder}
          </span>
        </div>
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
                className="font-sans w-full h-[30px] pl-7 pr-2.5 rounded-[7px] bg-[#1E1E1C] border border-transparent text-[12px] text-[#D8D4CE] placeholder:text-[#38352F] outline-none focus:border-[#2C2A28] transition-colors duration-[150ms]"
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
            {filtered.length === 0 && (
              <p className="font-sans text-[11.5px] text-[#38352F] text-center py-4">
                Nothing found.
              </p>
            )}
            {filtered.map((item) => {
              const sel = value ? getId(value) === getId(item) : false;
              return (
                <button
                  key={getId(item)}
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
                  <span
                    className="font-sans"
                    style={{ color: sel ? "#C8C3BC" : "#8A847D" }}
                  >
                    {item.name}
                  </span>
                  {sel && (
                    <Check
                      size={10}
                      style={{ color: "rgba(109,178,248,0.55)", flexShrink: 0 }}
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
                className="font-sans w-full h-[28px] rounded-[6px] text-[11px] text-[#46433F] hover:bg-[#1E1E1C] hover:text-[#7A7570] flex items-center justify-center gap-1 transition-colors duration-[100ms]"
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

/* ── Nav buttons ── */
function ContinueBtn({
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
      className="flex-1 h-[42px] rounded-[10px] font-sans text-[12.5px] font-semibold flex items-center justify-center gap-1.5 transition-all duration-[160ms] disabled:opacity-40"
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
      Continue <ChevronRight size={13} />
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
      className="flex-1 h-[42px] rounded-[10px] font-sans text-[12.5px] font-medium flex items-center justify-center gap-1.5 border border-[#242220] text-[#5A5650] hover:bg-[#1C1C1A] hover:text-[#B0ABA4] hover:border-[#2C2A28] transition-all duration-[160ms] disabled:opacity-40"
    >
      <ChevronLeft size={13} /> Back
    </button>
  );
}

/* ── Main component ── */
function InvitePanel({ open, onClose }: Props) {
  const [tab, setTab] = useState<Tab>("SEND");
  const [step, setStep] = useState<Step>(1);
  const [dir, setDir] = useState<1 | -1>(1);

  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("EMPLOYEE");
  const [jobTitle, setJobTitle] = useState("");
  const [department, setDepartment] = useState<any>(null);
  const [team, setTeam] = useState<any>(null);
  const [fieldError, setFieldError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [sending, setSending] = useState(false);

  const { sendInvite, invites, departments, teams, loading } = useInvites();

  const panelRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && step === 1 && tab === "SEND")
      setTimeout(() => emailRef.current?.focus(), 100);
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
      setEmail("");
      setRole("EMPLOYEE");
      setJobTitle("");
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

  /* filtered teams by department */
  const filteredTeams = useMemo(
    () =>
      department
        ? teams.filter(
            (t: any) =>
              t.departmentId?.toString() ===
              (department._id ?? department.id)?.toString(),
          )
        : teams,
    [teams, department],
  );

  function v1() {
    if (!email.trim() || !email.includes("@"))
      return "A valid work email is required.";
    return "";
  }
  function v2() {
    if (!jobTitle) return "Job title is required.";
    return "";
  }

  async function handleSend() {
    setSubmitError("");
    setSending(true);
    try {
      const res = await sendInvite({
        email: email.trim(),
        role,
        jobTitle,
        departmentId: (department?._id ?? department?.id)?.toString() || null,
        teamId: (team?._id ?? team?.id)?.toString() || null,
      });
      if (res?.success) {
        handleClose();
      } else {
        setSubmitError("Failed to send invite. Please try again.");
      }
    } catch (err: any) {
      setSubmitError(err?.response?.data?.error || "Failed to send invite.");
    } finally {
      setSending(false);
    }
  }

  if (!open) return null;

  return (
    <>
      <style>{`
        @keyframes panelIn { from{opacity:0;transform:translateY(-5px) scale(0.988);}to{opacity:1;transform:translateY(0) scale(1);} }
        @keyframes slideR  { from{opacity:0;transform:translateX(14px);}to{opacity:1;transform:translateX(0);} }
        @keyframes slideL  { from{opacity:0;transform:translateX(-14px);}to{opacity:1;transform:translateX(0);} }
        @keyframes spin    { to{transform:rotate(360deg);} }
        .inv-s::-webkit-scrollbar{width:3px;}
        .inv-s::-webkit-scrollbar-track{background:transparent;}
        .inv-s::-webkit-scrollbar-thumb{background:#242220;border-radius:4px;}
      `}</style>

      <div
        ref={panelRef}
        style={{ animation: "panelIn 0.16s ease-out" }}
        className="
          absolute top-[46px] right-0 z-[200]
          w-[460px]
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
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#1E1E1C] flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-[30px] h-[30px] rounded-[9px] bg-[#1C1C1A] border border-[#242220] flex items-center justify-center">
              <Send size={13} className="text-[#46433F]" />
            </div>
            <div>
              <p className="font-heading text-[13.5px] font-semibold text-[#D8D4CE] leading-tight">
                Workspace Invites
              </p>
              <p className="font-sans text-[10px] text-[#38352F] mt-0.5">
                Invite and manage pending members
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

        {/* ── TABS ── */}
        <div className="px-5 pt-3.5 pb-0 flex-shrink-0">
          <div className="flex gap-1 p-1 rounded-[10px] bg-[#1C1C1A] border border-[#242220]">
            {(["SEND", "PENDING"] as Tab[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className="flex-1 h-[32px] rounded-[7px] font-sans text-[11.5px] font-medium flex items-center justify-center gap-1.5 transition-all duration-[160ms]"
                style={{
                  background: tab === t ? "#222020" : "transparent",
                  color: tab === t ? "#C8C3BC" : "#46433F",
                  border:
                    tab === t ? "1px solid #2C2A28" : "1px solid transparent",
                }}
              >
                {t === "SEND" ? (
                  <Send
                    size={10}
                    style={{
                      color: tab === t ? "rgba(109,178,248,0.55)" : "#38352F",
                    }}
                  />
                ) : (
                  <Clock
                    size={10}
                    style={{
                      color: tab === t ? "rgba(109,178,248,0.55)" : "#38352F",
                    }}
                  />
                )}
                {t === "SEND" ? "Send Invite" : `Pending (${invites.length})`}
              </button>
            ))}
          </div>
        </div>

        {/* ── BODY ── */}
        <div className="flex-1 min-h-0 overflow-y-auto inv-s px-5 py-4">
          {/* ══ SEND TAB ══ */}
          {tab === "SEND" && (
            <div>
              {/* step indicator top-left */}
              <div className="flex items-center justify-between mb-4">
                <StepDots step={step} />
                <span className="font-sans text-[10px] text-[#38352F]">
                  {step} / 3
                </span>
              </div>

              {/* ── STEP 1: Email + Role ── */}
              {step === 1 && (
                <div
                  key="s1"
                  style={{
                    animation: `${dir === 1 ? "slideR" : "slideL"} 0.16s ease-out`,
                  }}
                  className="flex flex-col gap-3.5"
                >
                  <div>
                    <Label text="Work Email" required />
                    <div className="relative">
                      <Mail
                        size={12}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#46433F] pointer-events-none"
                      />
                      <input
                        ref={emailRef}
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setFieldError("");
                        }}
                        placeholder="naman@company.com"
                        className="font-sans w-full h-[42px] pl-8 pr-3 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12.5px] text-[#D8D4CE] placeholder:text-[#2E2C2A] outline-none focus:border-[#343230] transition-colors duration-[160ms]"
                      />
                    </div>
                  </div>

                  <div>
                    <Label text="Company Role" />
                    {/* role tab selector */}
                    <div className="flex gap-1 p-1 rounded-[10px] bg-[#1C1C1A] border border-[#242220]">
                      {(["EMPLOYEE", "MANAGER"] as Role[]).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setRole(r)}
                          className="flex-1 h-[34px] rounded-[7px] font-sans text-[11.5px] font-medium flex items-center justify-center gap-1.5 transition-all duration-[160ms]"
                          style={{
                            background: role === r ? "#222020" : "transparent",
                            color: role === r ? "#C8C3BC" : "#46433F",
                            border:
                              role === r
                                ? "1px solid #2C2A28"
                                : "1px solid transparent",
                          }}
                        >
                          {r === "EMPLOYEE" ? (
                            <User
                              size={10}
                              style={{
                                color:
                                  role === r
                                    ? "rgba(109,178,248,0.55)"
                                    : "#38352F",
                              }}
                            />
                          ) : (
                            <UserCog
                              size={10}
                              style={{
                                color:
                                  role === r
                                    ? "rgba(109,178,248,0.55)"
                                    : "#38352F",
                              }}
                            />
                          )}
                          {r === "EMPLOYEE" ? "Employee" : "Manager"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {fieldError && (
                    <p className="font-sans text-[11px] text-[#A07060]">
                      {fieldError}
                    </p>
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

              {/* ── STEP 2: Job Title + Department + Team ── */}
              {step === 2 && (
                <div
                  key="s2"
                  style={{
                    animation: `${dir === 1 ? "slideR" : "slideL"} 0.16s ease-out`,
                  }}
                  className="flex flex-col gap-3.5"
                >
                  {/* mini summary chip */}
                  <div
                    className="flex items-center gap-2 px-2.5 py-2 rounded-[8px]"
                    style={{
                      background: "#1C1C1A",
                      border: "1px solid #242220",
                    }}
                  >
                    <Mail size={11} className="text-[#46433F]" />
                    <p className="font-sans text-[11.5px] text-[#7A7570] truncate">
                      {email}
                    </p>
                    <div
                      className="ml-auto flex-shrink-0 px-2 py-0.5 rounded-full font-sans text-[9px] font-semibold"
                      style={{
                        background: "rgba(109,178,248,0.07)",
                        border: "1px solid rgba(109,178,248,0.16)",
                        color: "rgba(109,178,248,0.60)",
                      }}
                    >
                      {role}
                    </div>
                  </div>

                  <div>
                    <Label text="Job Title" required />
                    <JobTitleDropdown value={jobTitle} onChange={setJobTitle} />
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
                      icon={<Building2 size={11} />}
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
                      icon={<Users size={11} />}
                    />
                    {department && (
                      <p className="font-sans text-[10px] text-[#38352F] mt-1">
                        Showing {filteredTeams.length} team
                        {filteredTeams.length !== 1 ? "s" : ""} in{" "}
                        {department.name}
                      </p>
                    )}
                  </div>

                  {fieldError && (
                    <p className="font-sans text-[11px] text-[#A07060]">
                      {fieldError}
                    </p>
                  )}

                  <div className="flex gap-2 pt-1">
                    <BackBtn onClick={() => goTo(1)} />
                    <ContinueBtn
                      onClick={() => {
                        const e = v2();
                        if (e) {
                          setFieldError(e);
                          return;
                        }
                        goTo(3);
                      }}
                    />
                  </div>
                </div>
              )}

              {/* ── STEP 3: Review & Send ── */}
              {step === 3 && (
                <div
                  key="s3"
                  style={{
                    animation: `${dir === 1 ? "slideR" : "slideL"} 0.16s ease-out`,
                  }}
                  className="flex flex-col gap-3.5"
                >
                  {/* review card */}
                  <div className="rounded-[12px] border border-[#242220] bg-[#1C1C1A] p-4 flex flex-col gap-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-[36px] h-[36px] rounded-full flex items-center justify-center text-[13px] font-bold flex-shrink-0"
                        style={{
                          background: "rgba(109,178,248,0.10)",
                          border: "1px solid rgba(109,178,248,0.18)",
                          color: "rgba(109,178,248,0.65)",
                        }}
                      >
                        {email[0]?.toUpperCase() ?? "?"}
                      </div>
                      <div className="min-w-0">
                        <p className="font-sans text-[13px] font-semibold text-[#D8D4CE] truncate">
                          {email}
                        </p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="font-sans text-[10.5px] text-[#46433F]">
                            {role}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="h-[1px] bg-[#1E1E1C]" />

                    <div className="flex flex-col gap-2.5">
                      {[
                        { label: "Job Title", value: jobTitle, accent: true },
                        { label: "Department", value: department?.name || "—" },
                        { label: "Team", value: team?.name || "—" },
                      ].map(({ label, value, accent }) => (
                        <div
                          key={label}
                          className="flex items-center justify-between gap-3"
                        >
                          <span className="font-sans text-[11px] text-[#46433F] flex-shrink-0">
                            {label}
                          </span>
                          <span
                            className="font-sans text-[12px] font-medium text-right truncate"
                            style={{
                              color: accent
                                ? "rgba(109,178,248,0.65)"
                                : "#8A847D",
                            }}
                          >
                            {value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* ready strip */}
                  <div
                    className="flex items-center gap-2 px-3 py-2.5 rounded-[9px]"
                    style={{
                      background: "rgba(109,178,248,0.05)",
                      border: "1px solid rgba(109,178,248,0.12)",
                    }}
                  >
                    <CheckCircle2
                      size={12}
                      style={{ color: "rgba(109,178,248,0.50)", flexShrink: 0 }}
                    />
                    <p
                      className="font-sans text-[11px]"
                      style={{ color: "rgba(109,178,248,0.50)" }}
                    >
                      Invite will be delivered to{" "}
                      <span className="font-semibold">{email}</span>
                    </p>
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
                      <p className="font-sans text-[11px] text-[#A06060]">
                        {submitError}
                      </p>
                    </div>
                  )}

                  <div className="flex gap-2 pt-1">
                    <BackBtn onClick={() => goTo(2)} disabled={sending} />
                    <button
                      type="button"
                      onClick={handleSend}
                      disabled={sending}
                      className="flex-1 h-[42px] rounded-[10px] font-sans text-[12.5px] font-semibold flex items-center justify-center gap-2 transition-all duration-[160ms] disabled:opacity-45"
                      style={{
                        background: "rgba(240,158,90,0.08)",
                        color: "rgba(240,158,90,0.68)",
                        border: "1px solid rgba(240,158,90,0.18)",
                      }}
                      onMouseEnter={(e) => {
                        if (!sending)
                          e.currentTarget.style.background =
                            "rgba(240,158,90,0.13)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background =
                          "rgba(240,158,90,0.08)";
                      }}
                    >
                      {sending ? (
                        <>
                          <span
                            className="w-[12px] h-[12px] rounded-full border-2 border-[#F09E5A22]"
                            style={{
                              borderTopColor: "rgba(240,158,90,0.55)",
                              animation: "spin 0.65s linear infinite",
                            }}
                          />
                          Sending…
                        </>
                      ) : (
                        <>
                          <Send size={12} /> Send Invite
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ══ PENDING TAB ══ */}
          {tab === "PENDING" && (
            <div className="flex flex-col gap-2.5">
              {loading && (
                <div className="flex justify-center py-10">
                  <span
                    className="w-[18px] h-[18px] rounded-full border-2 border-[#242220]"
                    style={{
                      borderTopColor: "rgba(109,178,248,0.45)",
                      animation: "spin 0.7s linear infinite",
                    }}
                  />
                </div>
              )}

              {!loading && invites.length === 0 && (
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
                    <CheckCircle2
                      size={16}
                      style={{ color: "rgba(109,178,248,0.35)" }}
                    />
                  </div>
                  <p className="font-sans text-[12.5px] font-medium text-[#3E3C38] mb-1">
                    No pending invites
                  </p>
                  <p className="font-sans text-[11px] text-[#2E2C29] text-center max-w-[180px]">
                    All invites accepted or none sent yet.
                  </p>
                </div>
              )}

              {!loading &&
                invites.map((invite: any) => {
                  const sc = getStatusConfig(invite.status);
                  return (
                    <div
                      key={invite._id}
                      className="rounded-[12px] border border-[#242220] bg-[#1C1C1A] p-3.5 hover:border-[#2C2A28] hover:bg-[#1E1E1C] transition-colors duration-[160ms]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <div
                            className="w-[32px] h-[32px] rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0"
                            style={{
                              background: "rgba(109,178,248,0.09)",
                              border: "1px solid rgba(109,178,248,0.16)",
                              color: "rgba(109,178,248,0.60)",
                            }}
                          >
                            {invite.email?.[0]?.toUpperCase() ?? "?"}
                          </div>
                          <div className="min-w-0">
                            <p className="font-sans text-[12.5px] font-medium text-[#D0CBC4] truncate">
                              {invite.email}
                            </p>
                            <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                              <span className="font-sans text-[10.5px] text-[#46433F]">
                                {invite.role}
                              </span>
                              {invite.jobTitle && (
                                <>
                                  <span className="w-[2px] h-[2px] rounded-full bg-[#38352F]" />
                                  <span className="font-sans text-[10.5px] text-[#38352F]">
                                    {invite.jobTitle}
                                  </span>
                                </>
                              )}
                              {invite.departmentId?.name && (
                                <>
                                  <span className="w-[2px] h-[2px] rounded-full bg-[#38352F]" />
                                  <span className="font-sans text-[10px] text-[#38352F]">
                                    {invite.departmentId.name}
                                  </span>
                                </>
                              )}
                              {invite.createdAt && (
                                <>
                                  <span className="w-[2px] h-[2px] rounded-full bg-[#38352F]" />
                                  <span className="font-sans text-[10px] text-[#38352F]">
                                    {new Date(
                                      invite.createdAt,
                                    ).toLocaleDateString("en-US", {
                                      month: "short",
                                      day: "numeric",
                                    })}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <div
                          className="flex-shrink-0 h-[22px] px-2.5 rounded-full border flex items-center gap-1.5"
                          style={{ background: sc.bg, borderColor: sc.border }}
                        >
                          <span
                            className="w-[4px] h-[4px] rounded-full"
                            style={{ background: sc.dot }}
                          />
                          <span
                            className="font-sans text-[9.5px] font-semibold"
                            style={{ color: sc.text }}
                          >
                            {invite.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default InvitePanel;
