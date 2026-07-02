"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  X,
  Plus,
  Clock,
  CheckCircle,
  XCircle,
  Users,
  FileText,
  Building2,
  AlertCircle,
  Search,
  ChevronDown,
  Check,
  ChevronRight,
  ChevronLeft,
  UserCheck,
  Shield,
} from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
  teams: any[];
  createTeam: (data: {
    name: string;
    description?: string;
    departmentId?: string;
    memberIds?: string[];
    managerId?: string;
  }) => Promise<any>;
  approveTeam: (teamId: string) => Promise<void>;
  rejectTeam: (teamId: string) => Promise<void>;
  departments: any[];
  department: any;
  employees: any[];
  managers: any[];
  companyUsesDepartments: boolean;
  role: string;
};

type Tab = "CREATE" | "PENDING";
type Step = 1 | 2 | 3;

/* ── helpers ── */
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

/* ── sub-components ── */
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

function TabButton({
  active,
  onClick,
  icon,
  label,
  badge,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  badge?: number;
}) {
  return (
    <button
      onClick={onClick}
      className="flex-1 h-[36px] rounded-[9px] flex items-center justify-center gap-1.5 text-[12px] font-medium transition-all duration-[200ms]"
      style={{
        background: active ? "#242220" : "transparent",
        color: active ? "#D5D1CB" : "#4E4A45",
        border: active ? "1px solid #2E2C29" : "1px solid transparent",
      }}
    >
      <span style={{ color: active ? "#6DB2F8" : "#3A3836" }}>{icon}</span>
      {label}
      {badge !== undefined && badge > 0 && (
        <span
          className="min-w-[16px] h-[16px] rounded-full flex items-center justify-center text-[9px] font-semibold px-1"
          style={{
            background: "rgba(240,184,90,0.12)",
            color: "#F0B85A",
            border: "1px solid rgba(240,184,90,0.22)",
          }}
        >
          {badge}
        </span>
      )}
    </button>
  );
}

function DeptDropdown({
  departments,
  value,
  onChange,
  loading,
}: {
  departments: any[];
  value: any;
  onChange: (d: any) => void;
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
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 text-[12px] text-left transition-colors"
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
                        style={{ color: "rgba(109,178,248,0.7)", opacity: 0.6 }}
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

function TeamHeadDropdown({
  managers,
  value,
  onChange,
  loading,
}: {
  managers: any[];
  value: any;
  onChange: (d: any) => void;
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

  const filtered = useMemo(() => {
    return managers.filter((m) => {
      const name = m.userId?.name ?? "";
      const email = m.userId?.email ?? "";

      return (
        name.toLowerCase().includes(query.toLowerCase()) ||
        email.toLowerCase().includes(query.toLowerCase())
      );
    });
  }, [managers, query]);

  const meta = value ? getDeptMeta(value.userId.name) : null;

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
              {value.userId.name}
            </span>
          </div>
        ) : (
          <span className="text-[12.5px] text-[#38352F]">
            {loading ? "Loading…" : "Select team head"}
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
                placeholder="Search manager"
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
                No manager found.
              </p>
            )}
            {!loading &&
              filtered.map((m) => {
                const dm = getDeptMeta(m.userId.name);
                const sel = value?.userId?._id === m.userId._id;
                return (
                  <button
                    key={m.userId._id}
                    type="button"
                    onClick={() => {
                      onChange(sel ? null : m);
                      setOpen(false);
                      setQuery("");
                    }}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 text-[12px] text-left transition-colors"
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
                        {m.userId.name}
                      </span>
                    </div>
                    {sel && (
                      <Check
                        size={10}
                        style={{ color: "rgba(109,178,248,0.7)", opacity: 0.6 }}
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

function MemberSelector({
  employees,
  selected,
  onToggle,
  loading,
}: {
  employees: any[];
  selected: string[];
  onToggle: (id: string) => void;
  loading?: boolean;
}) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    return employees.filter((e) => {
      const name = e.userId?.name ?? "";
      const email = e.userId?.email ?? "";

      return (
        name.toLowerCase().includes(query.toLowerCase()) ||
        email.toLowerCase().includes(query.toLowerCase())
      );
    });
  }, [employees, query]);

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
          className="w-full h-[36px] pl-7 pr-3 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12px] text-[#D8D4CE] placeholder:text-[#38352F] outline-none focus:border-[#2E2C29] transition-colors"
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

      <div
        className="flex flex-col gap-1 max-h-[200px] overflow-y-auto"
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
            const userId = emp.userId._id;
            const isSel = selected.includes(userId);
            const ac = avatarColor(emp.userId.name ?? "");
            return (
              <button
                key={emp._id}
                type="button"
                onClick={() => onToggle(userId)}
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
                  {getInitials(emp.userId.name ?? "")}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] font-medium text-[#C0BBB4] truncate">
                    {emp.userId.name}
                  </p>
                  <p className="text-[10px] text-[#46433F] truncate">
                    {emp.role} • {emp.userId.email}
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

/* ── main ── */
function AdminCreateTeamPanel({
  open,
  onClose,
  teams,
  createTeam,
  approveTeam,
  rejectTeam,
  departments,
  department,
  employees,
  managers,
  companyUsesDepartments,
  role,
}: Props) {
  console.log("ROLE:", role);
  console.log("companyUsesDepartments:", companyUsesDepartments);
  const [tab, setTab] = useState<Tab>("CREATE");
  const [step, setStep] = useState<Step>(1);
  const [dir, setDir] = useState<1 | -1>(1);
  const [teamName, setTeamName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedDept, setSelectedDept] = useState<any>(null);
  const [selectedHead, setSelectedHead] = useState<any>(null);
  const [members, setMembers] = useState<string[]>([]);
  const [fieldError, setFieldError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  const pendingTeams = useMemo(
    () => teams.filter((t) => t.status === "PENDING"),
    [teams],
  );

  useEffect(() => {
    if (open && step === 1 && tab === "CREATE")
      setTimeout(() => nameRef.current?.focus(), 120);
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
      setTab("CREATE");
      setStep(1);
      setDir(1);
      setTeamName("");
      setDescription("");
      setSelectedDept(null);
      setSelectedHead(null);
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
        name: teamName,
        description,
        departmentId: selectedDept?._id,
        managerId: selectedHead?.userId?._id,
        memberIds: members,
      });
      handleClose();
    } catch (err: any) {
      setSubmitError(err?.response?.data?.error || "Failed to create team.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleApprove(teamId: string) {
    setApprovingId(teamId);
    try {
      await approveTeam(teamId);
    } finally {
      setApprovingId(null);
    }
  }

  async function handleReject(teamId: string) {
    setRejectingId(teamId);
    try {
      await rejectTeam(teamId);
    } finally {
      setRejectingId(null);
    }
  }

  if (!open) return null;

  const deptMeta = selectedDept ? getDeptMeta(selectedDept.name) : null;

  return (
    <>
      <style>{`
        @keyframes panelIn { from { opacity:0; transform:translateY(-5px) scale(0.988); } to { opacity:1; transform:translateY(0) scale(1); } }
        @keyframes slideR  { from { opacity:0; transform:translateX(14px); } to { opacity:1; transform:translateX(0); } }
        @keyframes slideL  { from { opacity:0; transform:translateX(-14px);} to { opacity:1; transform:translateX(0); } }
        @keyframes spin    { to { transform:rotate(360deg); } }
        .acp-s::-webkit-scrollbar { width:3px; }
        .acp-s::-webkit-scrollbar-track { background:transparent; }
        .acp-s::-webkit-scrollbar-thumb { background:#242220; border-radius:4px; }
      `}</style>

      {/* anchored panel */}
      <div
        ref={panelRef}
        style={{ animation: "panelIn 0.17s ease-out" }}
        className="absolute top-[60px] right-0 z-[200] w-[440px] max-h-[calc(100vh-120px)] rounded-[16px] border border-[#242220] bg-[#181816] shadow-[0px_16px_48px_rgba(0,0,0,0.55)] flex flex-col overflow-hidden"
      >
        {/* header */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#1E1E1C] flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-[32px] h-[32px] rounded-[9px] bg-[#1E1E1C] border border-[#242220] flex items-center justify-center">
              <Shield size={14} className="text-[#46433F]" />
            </div>
            <div>
              <p className="text-[13px] font-semibold text-[#C8C3BC]">
                Team Workspace
              </p>
              <p className="text-[10.5px] text-[#3A3835] mt-0.5">
                Create and manage organisation teams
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

        {/* tabs */}
        <div className="px-4 pt-3 pb-0 flex-shrink-0">
          <div className="flex gap-1 p-1 rounded-[11px] bg-[#151513] border border-[#1E1E1C]">
            <TabButton
              active={tab === "CREATE"}
              onClick={() => {
                setTab("CREATE");
                setStep(1);
              }}
              icon={<Plus size={11} />}
              label="Create Team"
            />
            <TabButton
              active={tab === "PENDING"}
              onClick={() => setTab("PENDING")}
              icon={<Clock size={11} />}
              label="Pending Review"
              badge={pendingTeams.length}
            />
          </div>
        </div>

        {/* scrollable body */}
        <div className="flex-1 min-h-0 overflow-y-auto acp-s px-4 py-4">
          {/* ══ CREATE TAB ══ */}
          {tab === "CREATE" && (
            <>
              {/* step indicator row */}
              <div className="flex items-center justify-between mb-4">
                <StepIndicator step={step} />
                <p className="text-[10px] text-[#3A3835]">Step {step} of 3</p>
              </div>

              {/* STEP 1 */}
              {step === 1 && (
                <div
                  key="s1"
                  style={{
                    animation: `${dir === 1 ? "slideR" : "slideL"} 0.17s ease-out`,
                  }}
                  className="flex flex-col gap-3"
                >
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
                      className="w-full h-[40px] px-3 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12.5px] text-[#D8D4CE] placeholder:text-[#2E2C2A] outline-none focus:border-[#343230] transition-colors"
                    />
                  </div>

                  <div>
                    <Label text="Description" optional />
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="What does this team own or focus on?"
                      rows={3}
                      className="w-full px-3 py-2.5 rounded-[10px] bg-[#1C1C1A] border border-[#242220] text-[12.5px] text-[#D8D4CE] placeholder:text-[#2E2C2A] resize-none outline-none focus:border-[#343230] transition-colors leading-relaxed"
                    />
                  </div>

                  <div
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-[9px]"
                    style={{
                      background: "#1C1C1A",
                      border: "1px solid #242220",
                    }}
                  >
                    <div
                      className="w-[26px] h-[26px] rounded-full flex items-center justify-center text-[9.5px] font-bold flex-shrink-0"
                      style={{
                        background: "rgba(109,178,248,0.10)",
                        border: "1px solid rgba(109,178,248,0.18)",
                        color: "rgba(109,178,248,0.60)",
                      }}
                    >
                      AD
                    </div>
                    <p className="text-[11px] text-[#5A7A90] truncate flex-1">
                      {role === "ADMIN"
                        ? "Select the team head."
                        : "You will be the team head."}
                    </p>
                    <UserCheck
                      size={12}
                      style={{ color: "rgba(109,178,248,0.35)", flexShrink: 0 }}
                    />
                  </div>

                  {fieldError && (
                    <p className="text-[11px] text-[#A07060]">{fieldError}</p>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (!teamName.trim()) {
                        setFieldError("Team name is required.");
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
                      e.currentTarget.style.background =
                        "rgba(109,178,248,0.12)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background =
                        "rgba(109,178,248,0.08)";
                    }}
                  >
                    Continue <ChevronRight size={12} />
                  </button>
                </div>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <div
                  key="s2"
                  style={{
                    animation: `${dir === 1 ? "slideR" : "slideL"} 0.17s ease-out`,
                  }}
                  className="flex flex-col gap-3"
                >
                  <div
                    className="flex items-center gap-2 px-2.5 py-2 rounded-[8px]"
                    style={{
                      background: "#1C1C1A",
                      border: "1px solid #242220",
                    }}
                  >
                    <Users size={11} className="text-[#46433F] flex-shrink-0" />
                    <p className="text-[12px] text-[#8A847D] truncate">
                      {teamName}
                    </p>
                  </div>

                  <div>
                    <Label
                      text="Department"
                      optional={!companyUsesDepartments}
                    />
                    <DeptDropdown
                      departments={departments}
                      value={selectedDept}
                      onChange={setSelectedDept}
                    />
                    <p className="text-[10.5px] text-[#38352F] mt-1.5">
                      This team will operate under the selected department.
                    </p>
                  </div>

                  <Label text="Team Head" />

                  <TeamHeadDropdown
                    managers={managers}
                    value={selectedHead}
                    onChange={setSelectedHead}
                  />

                  <p className="text-[10.5px] text-[#38352F] mt-1.5">
                    This manager will become the head of this team.
                  </p>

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
                        if (!selectedHead) {
                          setFieldError("Please select a team head.");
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
                        e.currentTarget.style.background =
                          "rgba(109,178,248,0.12)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background =
                          "rgba(109,178,248,0.08)";
                      }}
                    >
                      Continue <ChevronRight size={12} />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <div
                  key="s3"
                  style={{
                    animation: `${dir === 1 ? "slideR" : "slideL"} 0.17s ease-out`,
                  }}
                  className="flex flex-col gap-3"
                >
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
                      <p className="text-[11px] text-[#A06060]">
                        {submitError}
                      </p>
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
                        e.currentTarget.style.background =
                          "rgba(184,155,114,0.10)";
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
            </>
          )}

          {/* ══ PENDING TAB ══ */}
          {tab === "PENDING" && (
            <div className="flex flex-col gap-3">
              {pendingTeams.length === 0 && (
                <div className="flex flex-col items-center justify-center text-center py-12 rounded-[14px] border border-[#1E1E1C] bg-[#161614]">
                  <div className="w-[38px] h-[38px] rounded-full bg-[#1C1C1A] border border-[#242220] flex items-center justify-center mb-3">
                    <CheckCircle size={15} className="text-[#3A3A36]" />
                  </div>
                  <p className="text-[12.5px] font-medium text-[#4E4A45] mb-1">
                    All caught up
                  </p>
                  <p className="text-[11px] text-[#3A3836] max-w-[200px]">
                    No pending team requests to review.
                  </p>
                </div>
              )}

              {pendingTeams.map((team: any) => (
                <div
                  key={team._id}
                  className="rounded-[14px] border border-[#242220] bg-[#1C1C1A] p-4 transition-colors hover:border-[#2C2A28] hover:bg-[#1E1E1C]"
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-[34px] h-[34px] rounded-[10px] bg-[rgba(240,184,90,0.08)] border border-[rgba(240,184,90,0.18)] flex items-center justify-center flex-shrink-0">
                      <Clock size={13} className="text-[#F0B85A]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-[12.5px] font-semibold text-[#D8D4CE] truncate">
                          {team.name}
                        </h3>
                        <span
                          className="px-1.5 py-0.5 rounded-full text-[9px] font-semibold flex-shrink-0"
                          style={{
                            background: "rgba(240,184,90,0.10)",
                            color: "#F0B85A",
                            border: "1px solid rgba(240,184,90,0.18)",
                          }}
                        >
                          PENDING
                        </span>
                      </div>
                      {team.description && (
                        <p className="text-[11px] text-[#4E4A45] mt-0.5 line-clamp-2">
                          {team.description}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-1.5">
                        <p className="text-[10px] text-[#3E3C38]">
                          Requested by manager
                        </p>
                        <span className="w-[2px] h-[2px] rounded-full bg-[#3A3836]" />
                        <p className="text-[10px] text-[#3E3C38]">
                          {new Date(team.createdAt).toLocaleDateString(
                            "en-US",
                            { month: "short", day: "numeric", year: "numeric" },
                          )}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="h-[1px] bg-[#1E1E1C] mb-3" />

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleReject(team._id)}
                      disabled={
                        rejectingId === team._id || approvingId === team._id
                      }
                      className="flex-1 h-[34px] rounded-[9px] border border-[#2E2A2A] bg-[#1E1A1A] text-[11.5px] font-medium text-[#A07070] flex items-center justify-center gap-1.5 hover:bg-[#252020] hover:text-[#E07878] hover:border-[#3E2A2A] transition-all duration-[200ms] disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {rejectingId === team._id ? (
                        <span
                          className="w-[10px] h-[10px] rounded-full border-2 border-[#A0707040]"
                          style={{
                            borderTopColor: "#E07878",
                            animation: "spin 0.65s linear infinite",
                          }}
                        />
                      ) : (
                        <XCircle size={11} />
                      )}
                      Reject
                    </button>
                    <button
                      onClick={() => handleApprove(team._id)}
                      disabled={
                        approvingId === team._id || rejectingId === team._id
                      }
                      className="flex-1 h-[34px] rounded-[9px] text-[11.5px] font-semibold flex items-center justify-center gap-1.5 transition-all duration-[200ms] disabled:opacity-40 disabled:cursor-not-allowed"
                      style={{
                        background: "rgba(115,210,159,0.12)",
                        color: "#73D29F",
                        border: "1px solid rgba(115,210,159,0.22)",
                      }}
                      onMouseEnter={(e) => {
                        if (!approvingId)
                          e.currentTarget.style.background =
                            "rgba(115,210,159,0.18)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background =
                          "rgba(115,210,159,0.12)";
                      }}
                    >
                      {approvingId === team._id ? (
                        <span
                          className="w-[10px] h-[10px] rounded-full border-2 border-[#73D29F28]"
                          style={{
                            borderTopColor: "#73D29F",
                            animation: "spin 0.65s linear infinite",
                          }}
                        />
                      ) : (
                        <CheckCircle size={11} />
                      )}
                      Approve
                    </button>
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

export default AdminCreateTeamPanel;
