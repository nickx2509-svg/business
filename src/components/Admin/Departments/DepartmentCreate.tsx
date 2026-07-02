"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Building2,
  X,
  Search,
  ChevronDown,
  Check,
  DollarSign,
  User,
  AlertCircle,
} from "lucide-react";
import { useDepartments } from "../../../hook/admin/department/useDepartments";

type Props = {
  open: boolean;
  onClose: () => void;
};

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Active", dot: "#73D29F" },
  { value: "ARCHIVED", label: "Archived", dot: "#5A5650" },
];

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/* ── Label ── */
function Label({ text, optional }: { text: string; optional?: boolean }) {
  return (
    <div className="flex items-center gap-2 mb-1.5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#56524C]">
        {text}
      </p>
      {optional && (
        <span className="text-[10px] text-[#3E3C38] bg-[#252522] border border-[#2E2C29] px-1.5 py-0.5 rounded-[5px]">
          optional
        </span>
      )}
    </div>
  );
}

/* ── Toggle ── */
function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <div
      onClick={onChange}
      role="switch"
      aria-checked={on}
      className="w-[34px] h-[19px] rounded-full cursor-pointer relative transition-colors duration-200 flex-shrink-0"
      style={{ background: on ? "#6DB2F8" : "#2E2C29" }}
    >
      <div
        className="absolute top-[2.5px] w-[14px] h-[14px] rounded-full bg-white transition-all duration-200"
        style={{ left: on ? "17px" : "2.5px" }}
      />
    </div>
  );
}

/* ── Status dropdown ── */
function StatusDropdown({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function h(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    }
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const selected =
    STATUS_OPTIONS.find((s) => s.value === value) ?? STATUS_OPTIONS[0];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full h-[40px] px-3 rounded-[10px] bg-[#1E1D1B] border flex items-center justify-between text-[13px] transition-all duration-[180ms]"
        style={{ borderColor: open ? "#3A3936" : "#2A2927" }}
      >
        <div className="flex items-center gap-2">
          <span
            className="w-[5px] h-[5px] rounded-full"
            style={{ background: selected.dot }}
          />
          <span className="font-medium text-[#D5D1CB]">{selected.label}</span>
        </div>
        <ChevronDown
          size={13}
          className="text-[#4A4642] transition-transform duration-[180ms]"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0)" }}
        />
      </button>

      {open && (
        <div
          style={{ animation: "dpOpen 0.13s ease-out" }}
          className="absolute top-[calc(100%+5px)] left-0 right-0 z-50 rounded-[10px] border border-[#2A2927] bg-[#1A1A18] shadow-[0px_10px_28px_rgba(0,0,0,0.45)] overflow-hidden"
        >
          {STATUS_OPTIONS.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => {
                onChange(s.value);
                setOpen(false);
              }}
              className="w-full h-[38px] px-3 flex items-center justify-between text-[12.5px] transition-colors duration-[120ms]"
              style={{
                background: s.value === value ? "#252422" : "transparent",
                color: s.value === value ? "#E8E4DF" : "#8A847D",
              }}
              onMouseEnter={(e) => {
                if (s.value !== value)
                  e.currentTarget.style.background = "#222220";
              }}
              onMouseLeave={(e) => {
                if (s.value !== value)
                  e.currentTarget.style.background = "transparent";
              }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="w-[5px] h-[5px] rounded-full"
                  style={{ background: s.dot }}
                />
                {s.label}
              </div>
              {s.value === value && (
                <Check size={11} className="text-[#6DB2F8]" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Head search dropdown (uses real API data) ── */
function HeadDropdown({
  value,
  onChange,
  heads,
  loading,
}: {
  value: any;
  onChange: (v: any) => void;
  heads: any[];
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
      heads.filter(
        (h) =>
          h.name?.toLowerCase().includes(query.toLowerCase()) ||
          h.email?.toLowerCase().includes(query.toLowerCase()),
      ),
    [heads, query],
  );

  const AVATAR_COLORS = [
    "#6DB2F8",
    "#B996FF",
    "#73D29F",
    "#F0B85A",
    "#E87B7B",
    "#6DD2D2",
    "#D9B26C",
  ];
  function avatarColor(name: string) {
    let n = 0;
    for (let i = 0; i < name.length; i++) n += name.charCodeAt(i);
    return AVATAR_COLORS[n % AVATAR_COLORS.length];
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full h-[40px] px-3 rounded-[10px] bg-[#1E1D1B] border flex items-center justify-between text-[13px] transition-all duration-[180ms]"
        style={{ borderColor: open ? "#3A3936" : "#2A2927" }}
      >
        {value ? (
          <div className="flex items-center gap-2 min-w-0">
            <div
              className="w-[22px] h-[22px] rounded-full flex items-center justify-center text-[8px] font-bold flex-shrink-0"
              style={{
                background: `${avatarColor(value.name)}22`,
                color: avatarColor(value.name),
                border: `1px solid ${avatarColor(value.name)}44`,
              }}
            >
              {getInitials(value.name)}
            </div>
            <span className="text-[13px] font-medium text-[#D5D1CB] truncate">
              {value.name}
            </span>
            <span className="text-[11px] text-[#4A4642] truncate hidden sm:block">
              {value.email}
            </span>
          </div>
        ) : (
          <span className="text-[13px] text-[#3E3C38]">
            {loading ? "Loading…" : "Search and select a head"}
          </span>
        )}
        <ChevronDown
          size={13}
          className="text-[#4A4642] flex-shrink-0 ml-2 transition-transform duration-[180ms]"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0)" }}
        />
      </button>

      {open && (
        <div
          style={{ animation: "dpOpen 0.13s ease-out" }}
          className="absolute top-[calc(100%+5px)] left-0 right-0 z-50 rounded-[12px] border border-[#2A2927] bg-[#1A1A18] shadow-[0px_12px_32px_rgba(0,0,0,0.50)] overflow-hidden"
        >
          {/* search input */}
          <div className="p-2 border-b border-[#222220]">
            <div className="relative">
              <Search
                size={12}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#3E3C38] pointer-events-none"
              />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name or email…"
                className="w-full h-[32px] pl-7 pr-2.5 rounded-[8px] bg-[#222220] border border-transparent text-[12px] text-[#E8E4DF] placeholder:text-[#3E3C38] outline-none focus:border-[#2E2C29] transition-colors duration-[150ms]"
              />
            </div>
          </div>

          <div
            className="max-h-[192px] overflow-y-auto py-1"
            style={{
              scrollbarWidth: "thin",
              scrollbarColor: "#2A2927 transparent",
            }}
          >
            {loading && (
              <div className="flex items-center justify-center py-6">
                <span
                  className="w-[16px] h-[16px] rounded-full border-2 border-[#2A2927]"
                  style={{
                    borderTopColor: "#6DB2F8",
                    animation: "spin 0.65s linear infinite",
                  }}
                />
              </div>
            )}

            {!loading && filtered.length === 0 && (
              <p className="text-[12px] text-[#3E3C38] text-center py-5">
                No members found.
              </p>
            )}

            {!loading &&
              filtered.map((h: any) => {
                const ac = avatarColor(h.name);
                const isSelected = value?._id === h._id;
                return (
                  <button
                    key={h._id}
                    type="button"
                    onClick={() => {
                      onChange(h);
                      setOpen(false);
                      setQuery("");
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 text-[12.5px] text-left transition-colors duration-[120ms]"
                    style={{
                      background: isSelected ? "#252422" : "transparent",
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected)
                        e.currentTarget.style.background = "#222220";
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected)
                        e.currentTarget.style.background = isSelected
                          ? "#252422"
                          : "transparent";
                    }}
                  >
                    <div
                      className="w-[28px] h-[28px] rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0"
                      style={{
                        background: `${ac}1F`,
                        color: ac,
                        border: `1px solid ${ac}3D`,
                      }}
                    >
                      {getInitials(h.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12.5px] font-medium text-[#D5D1CB] truncate">
                        {h.name}
                      </p>
                      <p className="text-[11px] text-[#4A4642] truncate">
                        {h.email}
                      </p>
                    </div>
                    {isSelected && (
                      <Check
                        size={11}
                        className="text-[#6DB2F8] flex-shrink-0"
                      />
                    )}
                  </button>
                );
              })}
          </div>

          {/* clear option */}
          {value && (
            <div className="border-t border-[#222220] p-1.5">
              <button
                type="button"
                onClick={() => {
                  onChange(null);
                  setOpen(false);
                  setQuery("");
                }}
                className="w-full h-[32px] rounded-[8px] text-[11.5px] text-[#4A4642] hover:bg-[#222220] hover:text-[#8A847D] transition-colors duration-[120ms] flex items-center justify-center gap-1.5"
              >
                <X size={11} />
                Clear selection
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ── Main component ── */
function DepartmentCreate({ open, onClose }: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [head, setHead] = useState<any>(null);
  const [status, setStatus] = useState("ACTIVE");
  const [budgetEnabled, setBudgetEnabled] = useState(false);
  const [budget, setBudget] = useState("");
  const [submitError, setSubmitError] = useState("");

  const { heads, loading, createDepartment } = useDepartments();

  const modalRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  /* auto-focus name */
  useEffect(() => {
    if (open) setTimeout(() => nameRef.current?.focus(), 150);
  }, [open]);

  /* outside click */
  useEffect(() => {
    function h(e: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(e.target as Node))
        onClose();
    }
    if (open) document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open, onClose]);

  /* escape */
  useEffect(() => {
    function h(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);

  function reset() {
    setName("");
    setDescription("");
    setHead(null);
    setStatus("ACTIVE");
    setBudgetEnabled(false);
    setBudget("");
    setSubmitError("");
  }

  function handleClose() {
    reset();
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError("");
    if (!name.trim()) return;
    try {
      await createDepartment({
        name: name.trim(),
        description: description.trim() || undefined,
        headId: head?._id || undefined,
        status,
        budget: budgetEnabled && budget ? Number(budget) : null,
      });
      handleClose();
    } catch (err: any) {
      setSubmitError(
        err?.response?.data?.error || "Failed to create department.",
      );
    }
  }

  const canSubmit = name.trim().length > 0 && !loading;

  if (!open) return null;

  return (
    <>
      <style>{`
        @keyframes modalIn {
          from { opacity:0; transform:translateY(-6px) scale(0.985); }
          to   { opacity:1; transform:translateY(0) scale(1); }
        }
        @keyframes dpOpen {
          from { opacity:0; transform:translateY(-4px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes slideDown {
          from { opacity:0; transform:translateY(-6px); }
          to   { opacity:1; transform:translateY(0); }
        }
        .dept-scroll::-webkit-scrollbar { width: 4px; }
        .dept-scroll::-webkit-scrollbar-track { background: transparent; }
        .dept-scroll::-webkit-scrollbar-thumb { background: #2A2927; border-radius: 4px; }
      `}</style>

      <div
        ref={modalRef}
        style={{ animation: "modalIn 0.16s ease-out" }}
        className="
          absolute top-[46px] right-0 z-[200]
          w-[440px]
          rounded-[16px]
          border border-[#252422]
          bg-[#1A1A18]
          shadow-[0px_16px_42px_rgba(0,0,0,0.48)]
          overflow-hidden
        "
      >
        <form onSubmit={handleSubmit}>
          {/* ── HEADER ── */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#222220]">
            <div className="flex items-center gap-2.5">
              <div className="w-[30px] h-[30px] rounded-[9px] bg-[#222220] border border-[#2A2927] flex items-center justify-center flex-shrink-0">
                <Building2 size={14} className="text-[#56524C]" />
              </div>
              <div>
                <h3 className="text-[13.5px] font-semibold text-[#E8E4DF] leading-tight">
                  Create Department
                </h3>
                <p className="text-[11px] text-[#3E3C38] mt-0.5">
                  Add a new department to your organisation
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="w-[26px] h-[26px] rounded-[8px] flex items-center justify-center text-[#3E3C38] bg-[#1E1D1B] border border-[#252422] hover:text-[#C8C3BC] hover:border-[#2E2C29] transition-all duration-[180ms] flex-shrink-0"
            >
              <X size={12} />
            </button>
          </div>

          {/* ── FIELDS ── */}
          <div className="px-5 py-4 flex flex-col gap-3.5 max-h-[440px] overflow-y-auto dept-scroll">
            {/* Department Name */}
            <div>
              <Label text="Department Name" />
              <input
                ref={nameRef}
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSubmitError("");
                }}
                placeholder="e.g. Engineering, Design, Finance…"
                className="
                  w-full h-[40px] px-3 rounded-[10px]
                  bg-[#1E1D1B] border border-[#252422]
                  text-[13px] text-[#E8E4DF] placeholder:text-[#302E2C]
                  outline-none focus:border-[#3A3936]
                  transition-colors duration-[180ms]
                "
              />
            </div>

            {/* Description */}
            <div>
              <Label text="Description" optional />
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What does this department own or focus on?"
                rows={3}
                className="
                  w-full px-3 py-2.5 rounded-[10px]
                  bg-[#1E1D1B] border border-[#252422]
                  text-[13px] text-[#E8E4DF] placeholder:text-[#302E2C]
                  outline-none focus:border-[#3A3936]
                  transition-colors duration-[180ms]
                  resize-none leading-relaxed
                "
              />
            </div>

            {/* Department Head */}
            <div>
              <Label text="Department Head" optional />
              <HeadDropdown
                value={head}
                onChange={setHead}
                heads={heads}
                loading={loading}
              />
            </div>

            {/* Status */}
            <div>
              <Label text="Status" />
              <StatusDropdown value={status} onChange={setStatus} />
            </div>

            {/* Budget toggle card */}
            <div
              className="rounded-[10px] border px-4 py-3 transition-colors duration-[180ms]"
              style={{
                background: "#1E1D1B",
                borderColor: budgetEnabled ? "#2E2C29" : "#222220",
              }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[12.5px] font-medium text-[#C8C3BC]">
                    Department Budget
                  </p>
                  <p className="text-[11px] text-[#3E3C38] mt-0.5">
                    Optional yearly allocation
                  </p>
                </div>
                <Toggle
                  on={budgetEnabled}
                  onChange={() => setBudgetEnabled((v) => !v)}
                />
              </div>

              {budgetEnabled && (
                <div
                  style={{ animation: "slideDown 0.16s ease-out" }}
                  className="mt-3 pt-3 border-t border-[#222220]"
                >
                  <Label text="Annual Budget (USD)" />
                  <div className="relative">
                    <DollarSign
                      size={12}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#3E3C38] pointer-events-none"
                    />
                    <input
                      type="number"
                      min={0}
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      placeholder="0"
                      className="
                        w-full h-[38px] pl-7 pr-3 rounded-[9px]
                        bg-[#1A1A18] border border-[#252422]
                        text-[13px] text-[#E8E4DF] placeholder:text-[#302E2C]
                        outline-none focus:border-[#3A3936]
                        transition-colors duration-[180ms]
                      "
                    />
                  </div>
                </div>
              )}
            </div>

            {/* error */}
            {submitError && (
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-[9px] bg-[rgba(220,100,100,0.07)] border border-[rgba(220,100,100,0.18)]">
                <AlertCircle
                  size={12}
                  className="text-[#C07070] flex-shrink-0"
                />
                <p className="text-[11.5px] text-[#C07070]">{submitError}</p>
              </div>
            )}
          </div>

          {/* ── FOOTER ── */}
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-[#222220]">
            <button
              type="button"
              onClick={handleClose}
              className="h-[34px] px-4 rounded-[9px] border border-[#252422] text-[12px] font-medium text-[#56524C] hover:bg-[#222220] hover:text-[#C8C3BC] hover:border-[#2E2C29] transition-all duration-[180ms]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!canSubmit}
              className="h-[34px] px-5 rounded-[9px] text-[12px] font-semibold transition-all duration-[180ms] disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
              style={{
                background: canSubmit
                  ? "rgba(109,178,248,0.10)"
                  : "transparent",
                color: canSubmit ? "#6DB2F8" : "#3E3C38",
                border: canSubmit
                  ? "1px solid rgba(109,178,248,0.22)"
                  : "1px solid #252422",
              }}
              onMouseEnter={(e) => {
                if (canSubmit)
                  e.currentTarget.style.background = "rgba(109,178,248,0.15)";
              }}
              onMouseLeave={(e) => {
                if (canSubmit)
                  e.currentTarget.style.background = "rgba(109,178,248,0.10)";
              }}
            >
              {loading && (
                <span
                  className="w-[11px] h-[11px] rounded-full border-2 border-[#6DB2F840]"
                  style={{
                    borderTopColor: "#6DB2F8",
                    animation: "spin 0.65s linear infinite",
                  }}
                />
              )}
              {loading ? "Creating…" : "Create Department"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

export default DepartmentCreate;
