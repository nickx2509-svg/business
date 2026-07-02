"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  User,
  Mail,
  Briefcase,
  ChevronDown,
  Search,
  Plus,
  Check,
  ArrowLeft,
  Send,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { useInvites } from "../../../hook/useInvites";
import { useEffect, useMemo, useRef, useState } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
};

type Tab = "SEND" | "PENDING";
type Step = 1 | 2 | 3;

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

const ROLE_OPTIONS = ["EMPLOYEE", "MANAGER"];

function getStatusStyle(status: string) {
  switch (status?.toUpperCase()) {
    case "PENDING":
      return {
        bg: "rgba(184,155,114,0.10)",
        text: "#B89B72",
        border: "rgba(184,155,114,0.22)",
        dot: "#B89B72",
      };
    case "ACCEPTED":
      return {
        bg: "rgba(115,210,159,0.10)",
        text: "#73D29F",
        border: "rgba(115,210,159,0.22)",
        dot: "#73D29F",
      };
    case "EXPIRED":
      return {
        bg: "rgba(220,120,120,0.10)",
        text: "#E07878",
        border: "rgba(220,120,120,0.22)",
        dot: "#E07878",
      };
    default:
      return {
        bg: "rgba(184,155,114,0.10)",
        text: "#B89B72",
        border: "rgba(184,155,114,0.22)",
        dot: "#B89B72",
      };
  }
}

/* ── Role dropdown ── */
function RoleDropdown({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full h-[44px] px-3.5 rounded-[12px] bg-[#1E1D1B] border flex items-center justify-between text-[13px] transition-all duration-[200ms]"
        style={{ borderColor: open ? "#B89B72" : "#373632" }}
      >
        <span
          className={value ? "text-[#F5F3EF] font-medium" : "text-[#4A4642]"}
        >
          {value || "Select role"}
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.18 }}
        >
          <ChevronDown size={14} className="text-[#6A6560]" />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-[12px] border border-[#373632] bg-[#222220] shadow-[0px_14px_36px_rgba(0,0,0,0.45)] overflow-hidden py-1"
          >
            {ROLE_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                }}
                className="w-full flex items-center justify-between px-3.5 py-2.5 text-[13px] transition-colors duration-[150ms]"
                style={{
                  background:
                    opt === value ? "rgba(184,155,114,0.10)" : "transparent",
                  color: opt === value ? "#B89B72" : "#C8C2BB",
                }}
                onMouseEnter={(e) => {
                  if (opt !== value)
                    e.currentTarget.style.background = "#2A2927";
                }}
                onMouseLeave={(e) => {
                  if (opt !== value)
                    e.currentTarget.style.background = "transparent";
                }}
              >
                <span>{opt}</span>
                {opt === value && (
                  <Check size={12} className="text-[#B89B72]" />
                )}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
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
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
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
        className="w-full h-[44px] px-3.5 rounded-[12px] bg-[#1E1D1B] border flex items-center justify-between text-[13px] transition-all duration-[200ms]"
        style={{ borderColor: open ? "#B89B72" : "#373632" }}
      >
        <span
          className={value ? "text-[#F5F3EF] font-medium" : "text-[#4A4642]"}
        >
          {value || "Select a job title"}
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.18 }}
        >
          <ChevronDown size={14} className="text-[#6A6560]" />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-[12px] border border-[#373632] bg-[#222220] shadow-[0px_14px_36px_rgba(0,0,0,0.45)] overflow-hidden"
          >
            <div className="p-2 border-b border-[#2C2C29]">
              <div className="relative">
                <Search
                  size={12}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#4A4642] pointer-events-none"
                />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search job titles..."
                  className="w-full h-[32px] pl-7 pr-2.5 rounded-[8px] bg-[#2A2927] border border-transparent text-[12px] text-[#F5F3EF] placeholder:text-[#4A4642] outline-none focus:border-[#B89B72] transition-colors duration-[150ms]"
                />
              </div>
            </div>

            <div className="max-h-[190px] overflow-y-auto py-1">
              {filtered.length === 0 && !showCreate && (
                <p className="text-[12px] text-[#4A4642] text-center py-5">
                  No matching titles.
                </p>
              )}
              {filtered.map((opt, i) => (
                <button
                  key={opt}
                  type="button"
                  onMouseEnter={() => setHighlighted(i)}
                  onClick={() => commit(opt)}
                  className="w-full flex items-center justify-between gap-2 px-3.5 py-2 text-[12.5px] text-left transition-colors duration-[120ms]"
                  style={{
                    background:
                      i === highlighted
                        ? "#2A2927"
                        : opt === value
                          ? "rgba(184,155,114,0.08)"
                          : "transparent",
                    color: opt === value ? "#B89B72" : "#C8C2BB",
                  }}
                >
                  <span>{opt}</span>
                  {opt === value && (
                    <Check size={11} className="text-[#B89B72] flex-shrink-0" />
                  )}
                </button>
              ))}

              {showCreate && (
                <>
                  {filtered.length > 0 && (
                    <div className="h-[1px] bg-[#2C2C29] my-1 mx-2" />
                  )}
                  <button
                    type="button"
                    onMouseEnter={() => setHighlighted(filtered.length)}
                    onClick={() => commit(trimmed)}
                    className="w-full flex items-center gap-2 px-3.5 py-2 text-[12.5px] text-left transition-colors duration-[120ms]"
                    style={{
                      background:
                        highlighted === filtered.length
                          ? "#2A2927"
                          : "transparent",
                      color: "#B89B72",
                    }}
                  >
                    <Plus size={12} className="flex-shrink-0" />
                    <span className="truncate">
                      Create{" "}
                      <span className="font-semibold">
                        &ldquo;{trimmed}&rdquo;
                      </span>
                    </span>
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Progress indicator ── */
function StepDots({ step }: { step: Step }) {
  return (
    <div className="flex items-center gap-2">
      {([1, 2, 3] as Step[]).map((s) => (
        <div key={s} className="flex items-center gap-2">
          <div
            className="transition-all duration-300 rounded-full"
            style={{
              width: s === step ? 18 : 6,
              height: 6,
              background:
                s === step
                  ? "#B89B72"
                  : s < step
                    ? "rgba(184,155,114,0.40)"
                    : "#2E2D2A",
            }}
          />
          {s < 3 && (
            <div
              className="h-[1px] w-8 transition-colors duration-300 rounded-full"
              style={{
                background: s < step ? "rgba(184,155,114,0.35)" : "#252422",
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

/* ── Field wrapper ── */
function Field({
  label,
  icon,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#6A6560]">
        <span className="text-[#4A4642]">{icon}</span>
        {label}
      </label>
      {children}
    </div>
  );
}

/* ── Main component ── */
function InvitePanel({ open, onClose }: Props) {
  const [tab, setTab] = useState<Tab>("SEND");
  const [step, setStep] = useState<Step>(1);
  const [dir, setDir] = useState<1 | -1>(1);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("EMPLOYEE");
  const [jobTitle, setJobTitle] = useState("");
  const [sending, setSending] = useState(false);
  const [fieldError, setFieldError] = useState("");

  const { sendInvite, invites, loading } = useInvites();

  function goTo(next: Step) {
    setDir(next > step ? 1 : -1);
    setFieldError("");
    setStep(next);
  }

  function validateStep1() {
    if (!name.trim()) return "Full name is required.";
    if (!email.trim() || !email.includes("@"))
      return "A valid work email is required.";
    if (!role) return "Please select a role.";
    return "";
  }

  function validateStep2() {
    if (!jobTitle) return "Please select a job title.";
    return "";
  }

  async function handleSend() {
    setSending(true);
    try {
      const res = await sendInvite(email, role, jobTitle);
      if (res?.success) {
        setName("");
        setEmail("");
        setRole("EMPLOYEE");
        setJobTitle("");
        setStep(1);
        onClose();
      } else {
        setFieldError("Failed to send invite. Please try again.");
      }
    } catch {
      setFieldError("Failed to send invite. Please try again.");
    } finally {
      setSending(false);
    }
  }

  function handleClose() {
    onClose();
    setTimeout(() => {
      setStep(1);
      setDir(1);
      setName("");
      setEmail("");
      setRole("EMPLOYEE");
      setJobTitle("");
      setFieldError("");
    }, 250);
  }

  const slideVariants = {
    enter: (d: number) => ({ opacity: 0, x: d * 28 }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => ({ opacity: 0, x: d * -28 }),
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* overlay */}
          <motion.div
            onClick={handleClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-black/40 z-40"
          />

          {/* panel */}
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-[100px] right-[36px] z-50 w-[500px] rounded-[24px] border border-[#373632] bg-[#262623] shadow-[0px_32px_80px_rgba(0,0,0,0.55)] overflow-hidden flex flex-col max-h-[calc(100vh-140px)]"
          >
            {/* HEADER */}
            <div className="px-6 pt-6 pb-5 border-b border-[#2E2D2A] flex items-start justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-[40px] h-[40px] rounded-[13px] bg-[rgba(184,155,114,0.10)] border border-[rgba(184,155,114,0.20)] flex items-center justify-center">
                  <Send size={16} className="text-[#B89B72]" />
                </div>
                <div>
                  <h2 className="text-[17px] font-semibold text-[#F5F3EF]">
                    Workspace Invites
                  </h2>
                  <p className="text-[12px] text-[#5A5650] mt-0.5">
                    Invite and manage pending members
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="w-[30px] h-[30px] rounded-[9px] bg-[#2A2927] border border-[#373632] flex items-center justify-center text-[#6A6560] hover:bg-[#323028] hover:text-[#D5D1CB] transition-all duration-[200ms]"
              >
                <X size={13} />
              </button>
            </div>

            {/* TABS */}
            <div className="px-6 pt-4 pb-0 flex-shrink-0">
              <div className="flex gap-1 p-1 rounded-[12px] bg-[#1E1D1B] border border-[#2A2927]">
                {(["SEND", "PENDING"] as Tab[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className="flex-1 h-[36px] rounded-[9px] text-[12.5px] font-medium flex items-center justify-center gap-1.5 transition-all duration-[200ms]"
                    style={{
                      background: tab === t ? "#2E2D2A" : "transparent",
                      color: tab === t ? "#D5D1CB" : "#4A4642",
                      border:
                        tab === t
                          ? "1px solid #3A3936"
                          : "1px solid transparent",
                    }}
                  >
                    {t === "SEND" ? (
                      <Send
                        size={11}
                        style={{ color: tab === t ? "#B89B72" : "#3A3836" }}
                      />
                    ) : (
                      <Clock
                        size={11}
                        style={{ color: tab === t ? "#B89B72" : "#3A3836" }}
                      />
                    )}
                    {t === "SEND"
                      ? "Send Invite"
                      : `Pending (${invites.length})`}
                  </button>
                ))}
              </div>
            </div>

            {/* SCROLLABLE BODY */}
            <div
              className="flex-1 min-h-0 overflow-y-auto px-6 py-5"
              style={{
                scrollbarWidth: "thin",
                scrollbarColor: "#373632 transparent",
              }}
            >
              {/* ═══ SEND TAB ═══ */}
              {tab === "SEND" && (
                <div>
                  {/* step header */}
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#4A4642]">
                        Step {step} of 3
                      </p>
                      <p className="text-[14px] font-semibold text-[#F0EDE8] mt-0.5">
                        {step === 1
                          ? "Employee Information"
                          : step === 2
                            ? "Job Title"
                            : "Review & Send"}
                      </p>
                    </div>
                    <StepDots step={step} />
                  </div>

                  {/* step content with slide animation */}
                  <div className="overflow-hidden">
                    <AnimatePresence mode="wait" custom={dir}>
                      {/* STEP 1 */}
                      {step === 1 && (
                        <motion.div
                          key="step1"
                          custom={dir}
                          variants={slideVariants}
                          initial="enter"
                          animate="center"
                          exit="exit"
                          transition={{
                            duration: 0.22,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="flex flex-col gap-4"
                        >
                          <Field label="Full Name" icon={<User size={11} />}>
                            <input
                              value={name}
                              onChange={(e) => {
                                setName(e.target.value);
                                setFieldError("");
                              }}
                              placeholder="Naman Sharma"
                              className="w-full h-[44px] px-3.5 rounded-[12px] bg-[#1E1D1B] border border-[#373632] text-[13px] text-[#F5F3EF] placeholder:text-[#3E3C38] outline-none focus:border-[#B89B72] transition-colors duration-[200ms]"
                            />
                          </Field>

                          <Field label="Work Email" icon={<Mail size={11} />}>
                            <input
                              value={email}
                              onChange={(e) => {
                                setEmail(e.target.value);
                                setFieldError("");
                              }}
                              placeholder="naman@company.com"
                              className="w-full h-[44px] px-3.5 rounded-[12px] bg-[#1E1D1B] border border-[#373632] text-[13px] text-[#F5F3EF] placeholder:text-[#3E3C38] outline-none focus:border-[#B89B72] transition-colors duration-[200ms]"
                            />
                          </Field>

                          <Field
                            label="Company Role"
                            icon={<Briefcase size={11} />}
                          >
                            <RoleDropdown value={role} onChange={setRole} />
                          </Field>

                          {fieldError && (
                            <p className="text-[11.5px] text-[#E07878] px-1">
                              {fieldError}
                            </p>
                          )}

                          <div className="pt-1">
                            <motion.button
                              whileTap={{ scale: 0.98 }}
                              onClick={() => {
                                const err = validateStep1();
                                if (err) {
                                  setFieldError(err);
                                  return;
                                }
                                goTo(2);
                              }}
                              className="w-full h-[44px] rounded-[12px] text-[13px] font-semibold flex items-center justify-center gap-2 transition-all duration-[200ms]"
                              style={{
                                background: "#B89B72",
                                color: "#181714",
                              }}
                              onMouseEnter={(e) =>
                                (e.currentTarget.style.background = "#C5A47A")
                              }
                              onMouseLeave={(e) =>
                                (e.currentTarget.style.background = "#B89B72")
                              }
                            >
                              Continue
                            </motion.button>
                          </div>
                        </motion.div>
                      )}

                      {/* STEP 2 */}
                      {step === 2 && (
                        <motion.div
                          key="step2"
                          custom={dir}
                          variants={slideVariants}
                          initial="enter"
                          animate="center"
                          exit="exit"
                          transition={{
                            duration: 0.22,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="flex flex-col gap-4"
                        >
                          {/* mini summary */}
                          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-[12px] bg-[#1E1D1B] border border-[#2A2927]">
                            <div className="w-[28px] h-[28px] rounded-full bg-[rgba(184,155,114,0.12)] border border-[rgba(184,155,114,0.22)] flex items-center justify-center text-[10px] font-bold text-[#B89B72] flex-shrink-0">
                              {name.trim() ? name.trim()[0].toUpperCase() : "?"}
                            </div>
                            <div className="min-w-0">
                              <p className="text-[12px] font-medium text-[#D5D1CB] truncate">
                                {name}
                              </p>
                              <p className="text-[10.5px] text-[#4A4642] truncate">
                                {email}
                              </p>
                            </div>
                            <span className="ml-auto flex-shrink-0 px-2 py-0.5 rounded-full text-[9px] font-semibold bg-[rgba(184,155,114,0.10)] text-[#B89B72] border border-[rgba(184,155,114,0.20)]">
                              {role}
                            </span>
                          </div>

                          <Field
                            label="Job Title"
                            icon={<Briefcase size={11} />}
                          >
                            <JobTitleDropdown
                              value={jobTitle}
                              onChange={setJobTitle}
                            />
                          </Field>

                          {fieldError && (
                            <p className="text-[11.5px] text-[#E07878] px-1">
                              {fieldError}
                            </p>
                          )}

                          <div className="flex gap-2 pt-1">
                            <motion.button
                              whileTap={{ scale: 0.98 }}
                              onClick={() => goTo(1)}
                              className="flex-1 h-[44px] rounded-[12px] text-[13px] font-medium flex items-center justify-center gap-1.5 border border-[#373632] text-[#8A847D] hover:bg-[#2C2C29] hover:text-[#D5D1CB] hover:border-[#4A4642] transition-all duration-[200ms]"
                            >
                              <ArrowLeft size={13} />
                              Back
                            </motion.button>
                            <motion.button
                              whileTap={{ scale: 0.98 }}
                              onClick={() => {
                                const err = validateStep2();
                                if (err) {
                                  setFieldError(err);
                                  return;
                                }
                                goTo(3);
                              }}
                              className="flex-1 h-[44px] rounded-[12px] text-[13px] font-semibold flex items-center justify-center gap-2 transition-all duration-[200ms]"
                              style={{
                                background: "#B89B72",
                                color: "#181714",
                              }}
                              onMouseEnter={(e) =>
                                (e.currentTarget.style.background = "#C5A47A")
                              }
                              onMouseLeave={(e) =>
                                (e.currentTarget.style.background = "#B89B72")
                              }
                            >
                              Continue
                            </motion.button>
                          </div>
                        </motion.div>
                      )}

                      {/* STEP 3 — review */}
                      {step === 3 && (
                        <motion.div
                          key="step3"
                          custom={dir}
                          variants={slideVariants}
                          initial="enter"
                          animate="center"
                          exit="exit"
                          transition={{
                            duration: 0.22,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="flex flex-col gap-4"
                        >
                          {/* review card */}
                          <div className="rounded-[16px] border border-[#2E2D2A] bg-[#1E1D1B] p-4">
                            {/* avatar + name */}
                            <div className="flex items-center gap-3 mb-4">
                              <div className="w-[44px] h-[44px] rounded-full bg-[rgba(184,155,114,0.12)] border border-[rgba(184,155,114,0.22)] flex items-center justify-center text-[15px] font-bold text-[#B89B72] flex-shrink-0">
                                {name.trim()
                                  ? name.trim()[0].toUpperCase()
                                  : "?"}
                              </div>
                              <div>
                                <p className="text-[14px] font-semibold text-[#F5F3EF]">
                                  {name}
                                </p>
                                <p className="text-[12px] text-[#5A5650]">
                                  {email}
                                </p>
                              </div>
                            </div>

                            <div className="h-[1px] bg-[#252422] mb-4" />

                            <div className="flex flex-col gap-3">
                              {[
                                { label: "Company Role", value: role },
                                {
                                  label: "Job Title",
                                  value: jobTitle,
                                  highlight: true,
                                },
                              ].map(({ label, value, highlight }) => (
                                <div
                                  key={label}
                                  className="flex items-center justify-between gap-3"
                                >
                                  <span className="text-[11.5px] text-[#4A4642]">
                                    {label}
                                  </span>
                                  <span
                                    className="text-[13px] font-medium text-right truncate"
                                    style={{
                                      color: highlight ? "#B89B72" : "#C8C2BB",
                                    }}
                                  >
                                    {value}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* ready chip */}
                          <div className="flex items-center gap-2 px-3 py-2.5 rounded-[12px] bg-[rgba(115,210,159,0.06)] border border-[rgba(115,210,159,0.18)]">
                            <CheckCircle2
                              size={13}
                              className="text-[#73D29F] flex-shrink-0"
                            />
                            <p className="text-[12px] text-[#73D29F]">
                              Ready to send — invite will be delivered to{" "}
                              <span className="font-semibold">{email}</span>
                            </p>
                          </div>

                          {fieldError && (
                            <p className="text-[11.5px] text-[#E07878] px-1">
                              {fieldError}
                            </p>
                          )}

                          <div className="flex gap-2 pt-1">
                            <motion.button
                              whileTap={{ scale: 0.98 }}
                              onClick={() => goTo(2)}
                              disabled={sending}
                              className="flex-1 h-[44px] rounded-[12px] text-[13px] font-medium flex items-center justify-center gap-1.5 border border-[#373632] text-[#8A847D] hover:bg-[#2C2C29] hover:text-[#D5D1CB] hover:border-[#4A4642] transition-all duration-[200ms] disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              <ArrowLeft size={13} />
                              Back
                            </motion.button>
                            <motion.button
                              whileTap={{ scale: 0.98 }}
                              onClick={handleSend}
                              disabled={sending}
                              className="flex-1 h-[44px] rounded-[12px] text-[13px] font-semibold flex items-center justify-center gap-2 transition-all duration-[200ms] disabled:opacity-50 disabled:cursor-not-allowed"
                              style={{
                                background: "#B89B72",
                                color: "#181714",
                              }}
                              onMouseEnter={(e) => {
                                if (!sending)
                                  e.currentTarget.style.background = "#C5A47A";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.background = "#B89B72";
                              }}
                            >
                              {sending ? (
                                <span
                                  className="w-[13px] h-[13px] rounded-full border-2 border-[#18171440]"
                                  style={{
                                    borderTopColor: "#181714",
                                    animation: "spin 0.65s linear infinite",
                                  }}
                                />
                              ) : (
                                <Send size={13} />
                              )}
                              {sending ? "Sending…" : "Send Invite"}
                            </motion.button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              )}

              {/* ═══ PENDING TAB ═══ */}
              {tab === "PENDING" && (
                <div className="flex flex-col gap-3">
                  {loading && (
                    <div className="flex items-center justify-center py-10">
                      <span
                        className="w-[20px] h-[20px] rounded-full border-2 border-[#2E2D2A]"
                        style={{
                          borderTopColor: "#B89B72",
                          animation: "spin 0.7s linear infinite",
                        }}
                      />
                    </div>
                  )}

                  {!loading && invites.length === 0 && (
                    <div className="flex flex-col items-center justify-center text-center py-14 rounded-[16px] border border-[#222220] bg-[#1A1918]">
                      <div className="w-[40px] h-[40px] rounded-full bg-[#1E1D1B] border border-[#2A2927] flex items-center justify-center mb-3">
                        <CheckCircle2 size={17} className="text-[#3A3836]" />
                      </div>
                      <p className="text-[13px] font-medium text-[#4A4642] mb-1">
                        No pending invites
                      </p>
                      <p className="text-[11.5px] text-[#3A3836] max-w-[200px]">
                        All invites have been accepted or none have been sent
                        yet.
                      </p>
                    </div>
                  )}

                  {!loading &&
                    invites.map((invite: any) => {
                      const ss = getStatusStyle(invite.status);
                      return (
                        <div
                          key={invite._id}
                          className="rounded-[16px] border border-[#2A2927] bg-[#1E1D1B] p-4 hover:border-[#373632] hover:bg-[#222220] transition-all duration-[200ms]"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-[34px] h-[34px] rounded-full bg-[rgba(184,155,114,0.10)] border border-[rgba(184,155,114,0.18)] flex items-center justify-center text-[11px] font-bold text-[#B89B72] flex-shrink-0">
                                {invite.email?.[0]?.toUpperCase() ?? "?"}
                              </div>
                              <div className="min-w-0">
                                <p className="text-[13px] font-medium text-[#F0EDE8] truncate">
                                  {invite.email}
                                </p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-[11px] text-[#4A4642]">
                                    {invite.role}
                                  </span>
                                  <span className="w-[3px] h-[3px] rounded-full bg-[#3A3836]" />
                                  <span className="text-[11px] text-[#3A3836]">
                                    {new Date(
                                      invite.createdAt,
                                    ).toLocaleDateString("en-US", {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    })}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div
                              className="flex-shrink-0 h-[24px] px-2.5 rounded-full border flex items-center gap-1.5"
                              style={{
                                background: ss.bg,
                                borderColor: ss.border,
                              }}
                            >
                              <span
                                className="w-[4px] h-[4px] rounded-full"
                                style={{ background: ss.dot }}
                              />
                              <span
                                className="text-[9.5px] font-semibold"
                                style={{ color: ss.text }}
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
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default InvitePanel;
