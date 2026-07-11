import React, { useState } from "react";
import {
  Users,
  GitBranch,
  FolderOpen,
  CheckCircle2,
  Zap,
  MapPin,
  DollarSign,
  Mail,
  Calendar,
  Clock,
  Hash,
  Gauge,
  Eye,
  Pencil,
  Archive,
  MoreHorizontal,
  Building2,
  Code2,
  Palette,
  TrendingUp,
  HeartHandshake,
  BadgeDollarSign,
  ShieldCheck,
  Megaphone,
  Cog,
  Layers,
  AlertCircle,
} from "lucide-react";
import { useDepartments } from "../../../hook/admin/department/useDepartments";
import EditDepartmentForm from "./EditDepartmentForm";
import EditModal from "../../common/EditModal";
import { useEditDepartment } from "../../../hook/admin/department/useEditDepartment";

/* ── Types from real API ── */
type Department = {
  _id: string;
  name: string;
  description: string;
  status: string;
  budget: number | null;
  location: string;
  createdAt: string;
  updatedAt: string;
  head: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  } | null;
  employees: number;
  teams: number;
  projects: number;
  activeProjects: number;
  completedProjects: number;
};

/* ── Department icon/colour map ── */
const DEPT_CONFIG: Record<
  string,
  { icon: React.ReactNode; bg: string; border: string; text: string }
> = {
  Engineering: {
    icon: <Code2 size={18} />,
    bg: "rgba(109,178,248,0.09)",
    border: "rgba(109,178,248,0.18)",
    text: "#6DB2F8",
  },
  Design: {
    icon: <Palette size={18} />,
    bg: "rgba(185,150,255,0.09)",
    border: "rgba(185,150,255,0.18)",
    text: "#B996FF",
  },
  Marketing: {
    icon: <Megaphone size={18} />,
    bg: "rgba(240,184,90,0.09)",
    border: "rgba(240,184,90,0.18)",
    text: "#F0B85A",
  },
  Sales: {
    icon: <TrendingUp size={18} />,
    bg: "rgba(115,210,159,0.09)",
    border: "rgba(115,210,159,0.18)",
    text: "#73D29F",
  },
  Finance: {
    icon: <BadgeDollarSign size={18} />,
    bg: "rgba(232,180,120,0.09)",
    border: "rgba(232,180,120,0.18)",
    text: "#E8B478",
  },
  HR: {
    icon: <HeartHandshake size={18} />,
    bg: "rgba(232,120,120,0.09)",
    border: "rgba(232,120,120,0.18)",
    text: "#E87878",
  },
  Operations: {
    icon: <Cog size={18} />,
    bg: "rgba(109,210,210,0.09)",
    border: "rgba(109,210,210,0.18)",
    text: "#6DD2D2",
  },
  Legal: {
    icon: <ShieldCheck size={18} />,
    bg: "rgba(184,155,114,0.09)",
    border: "rgba(184,155,114,0.18)",
    text: "#B89B72",
  },
  Product: {
    icon: <Layers size={18} />,
    bg: "rgba(109,178,248,0.09)",
    border: "rgba(109,178,248,0.18)",
    text: "#6DB2F8",
  },
};

function getDeptConfig(name: string) {
  for (const key of Object.keys(DEPT_CONFIG)) {
    if (name.toLowerCase().includes(key.toLowerCase())) return DEPT_CONFIG[key];
  }
  return {
    icon: <Building2 size={18} />,
    bg: "rgba(109,178,248,0.09)",
    border: "rgba(109,178,248,0.18)",
    text: "#6DB2F8",
  };
}

function getStatusConfig(status: string) {
  switch (status?.toLowerCase()) {
    case "active":
      return {
        bg: "rgba(115,210,159,0.09)",
        text: "#73D29F",
        border: "rgba(115,210,159,0.20)",
        dot: "#73D29F",
      };
    case "archived":
      return {
        bg: "rgba(100,98,94,0.10)",
        text: "#6A6662",
        border: "rgba(100,98,94,0.20)",
        dot: "#6A6662",
      };
    default:
      return {
        bg: "rgba(240,184,90,0.09)",
        text: "#F0B85A",
        border: "rgba(240,184,90,0.20)",
        dot: "#F0B85A",
      };
  }
}

function getInitials(name?: string | null) {
  if (!name || typeof name !== "string") return "--";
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

function formatBudget(b: number | null): string {
  if (!b) return "—";
  if (b >= 1_000_000) return `$${(b / 1_000_000).toFixed(1)}M`;
  if (b >= 1_000) return `$${(b / 1_000).toFixed(0)}K`;
  return `$${b}`;
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

/* ── Metric pill ── */
function MetricPill({
  icon,
  value,
  label,
  iconColor,
  iconBg,
  iconBorder,
  hovered,
}: {
  icon: React.ReactNode;
  value: number;
  label: string;
  iconColor: string;
  iconBg: string;
  iconBorder: string;
  hovered: boolean;
}) {
  return (
    <div
      className="flex flex-col gap-2 px-3.5 py-3 rounded-[12px] transition-colors duration-[200ms]"
      style={{
        background: hovered
          ? "rgba(255,255,255,0.032)"
          : "rgba(255,255,255,0.018)",
        border: `1px solid ${hovered ? "rgba(255,255,255,0.065)" : "rgba(255,255,255,0.038)"}`,
        minWidth: 82,
      }}
    >
      <div
        className="w-[26px] h-[26px] rounded-[7px] flex items-center justify-center"
        style={{
          background: iconBg,
          border: `1px solid ${iconBorder}`,
          color: iconColor,
        }}
      >
        {icon}
      </div>
      <div>
        <p
          className="text-[20px] font-bold leading-none"
          style={{ color: hovered ? "#F0EDE8" : "#C8C3BC" }}
        >
          {value}
        </p>
        <p className="text-[10.5px] text-[#46433F] mt-1 whitespace-nowrap">
          {label}
        </p>
      </div>
    </div>
  );
}

/* ── Action button ── */
// inside your same file — replace the ActionBtn function

function ActionBtn({
  icon,
  label,
  visible,
  danger,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  visible: boolean;
  danger?: boolean;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const [hov, setHov] = useState(false);
  return (
    <button
      title={label}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={(e) => {
        e.stopPropagation(); // stop the card's own onClick (onView) from firing
        onClick?.(e);
      }}
      className="w-[30px] h-[30px] rounded-[8px] flex items-center justify-center transition-all duration-[180ms]"
      style={{
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? "auto" : "none",
        background: hov
          ? danger
            ? "rgba(220,100,100,0.10)"
            : "rgba(255,255,255,0.055)"
          : "rgba(255,255,255,0.025)",
        border: `1px solid ${hov ? (danger ? "rgba(220,100,100,0.22)" : "rgba(255,255,255,0.09)") : "rgba(255,255,255,0.045)"}`,
        color: hov ? (danger ? "#D07070" : "#C8C3BC") : "#4E4A46",
      }}
    >
      {icon}
    </button>
  );
}

/* ── Meta chip ── */
function MetaChip({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-[#3A3835]">{icon}</span>
      <span className="text-[10.5px] text-[#3A3835]">{label}</span>
      <span className="text-[10.5px] text-[#54504B] font-medium">{value}</span>
    </div>
  );
}
function MetaDot() {
  return (
    <span className="w-[3px] h-[3px] rounded-full bg-[#2C2A27] flex-shrink-0" />
  );
}

/* ── Department card ── */
function DepartmentCard({
  dept,
  onView,
  onEdit, // NEW
}: {
  dept: Department;
  onView: (department: Department) => void;
  onEdit: (
    department: Department,
    e: React.MouseEvent<HTMLButtonElement>,
  ) => void; // NEW
}) {
  const [hovered, setHovered] = useState(false);
  const dc = getDeptConfig(dept.name);
  const sc = getStatusConfig(dept.status);

  const utilizationPct =
    dept.projects > 0
      ? Math.min(Math.round((dept.activeProjects / dept.projects) * 100), 100)
      : 0;
  const utilizationColor =
    utilizationPct >= 80
      ? "#D07070"
      : utilizationPct >= 50
        ? "#E0AA50"
        : "#70C090";

  const ac = dept.head ? avatarColor(dept.head.name) : "#6DB2F8";

  return (
    <div
      onClick={() => onView(dept)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="rounded-[18px] cursor-pointer transition-colors duration-[200ms]"
      style={{
        background: hovered ? "#232220" : "#1E1D1B",
        border: `1px solid ${hovered ? "#2E2C29" : "#252320"}`,
        boxShadow: hovered
          ? "0px 4px 20px rgba(0,0,0,0.30)"
          : "0px 1px 3px rgba(0,0,0,0.18)",
        padding: "22px 22px 18px 22px",
      }}
    >
      {/* ── ROW 1: left identity + right head panel ── */}
      <div className="flex items-start gap-5">
        {/* LEFT */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-3 mb-4">
            {/* dept icon */}
            <div
              className="w-[42px] h-[42px] rounded-[12px] flex items-center justify-center flex-shrink-0 transition-colors duration-[200ms]"
              style={{
                background: hovered ? dc.bg.replace("0.09", "0.14") : dc.bg,
                border: `1px solid ${dc.border}`,
                color: dc.text,
              }}
            >
              {dc.icon}
            </div>

            <div className="min-w-0 flex-1">
              {/* name + status */}
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h2
                  className="text-[17px] font-semibold leading-tight transition-colors duration-[200ms]"
                  style={{ color: hovered ? "#F5F3EF" : "#E8E4DF" }}
                >
                  {dept.name}
                </h2>
                <div
                  className="flex items-center gap-1.5 h-[20px] px-2 rounded-full flex-shrink-0"
                  style={{
                    background: sc.bg,
                    border: `1px solid ${sc.border}`,
                  }}
                >
                  <span
                    className="w-[4px] h-[4px] rounded-full"
                    style={{ background: sc.dot }}
                  />
                  <span
                    className="text-[9.5px] font-semibold"
                    style={{ color: sc.text }}
                  >
                    {dept.status.charAt(0).toUpperCase() +
                      dept.status.slice(1).toLowerCase()}
                  </span>
                </div>
              </div>

              {/* description */}
              <p className="text-[12.5px] text-[#4E4A46] leading-relaxed line-clamp-2 max-w-[400px]">
                {dept.description || "No description provided."}
              </p>

              {/* created date */}
              <div className="flex items-center gap-1.5 mt-2">
                <Calendar size={10} className="text-[#3A3835]" />
                <span className="text-[10.5px] text-[#3A3835]">
                  Created {formatDate(dept.createdAt)}
                </span>
              </div>
            </div>
          </div>

          {/* metrics row */}
          <div className="flex items-stretch gap-2 flex-wrap">
            <MetricPill
              icon={<Users size={12} />}
              value={dept.employees}
              label="Employees"
              iconColor="#6DB2F8"
              iconBg="rgba(109,178,248,0.09)"
              iconBorder="rgba(109,178,248,0.18)"
              hovered={hovered}
            />
            <MetricPill
              icon={<GitBranch size={12} />}
              value={dept.teams}
              label="Teams"
              iconColor="#B996FF"
              iconBg="rgba(185,150,255,0.09)"
              iconBorder="rgba(185,150,255,0.18)"
              hovered={hovered}
            />
            <MetricPill
              icon={<FolderOpen size={12} />}
              value={dept.projects}
              label="Projects"
              iconColor="#F0B85A"
              iconBg="rgba(240,184,90,0.09)"
              iconBorder="rgba(240,184,90,0.18)"
              hovered={hovered}
            />
            <MetricPill
              icon={<CheckCircle2 size={12} />}
              value={dept.completedProjects}
              label="Completed"
              iconColor="#73D29F"
              iconBg="rgba(115,210,159,0.09)"
              iconBorder="rgba(115,210,159,0.18)"
              hovered={hovered}
            />
            <MetricPill
              icon={<Zap size={12} />}
              value={dept.activeProjects}
              label="Active"
              iconColor="#6DD2D2"
              iconBg="rgba(109,210,210,0.09)"
              iconBorder="rgba(109,210,210,0.18)"
              hovered={hovered}
            />
          </div>
        </div>

        {/* RIGHT — head + budget + location */}
        <div className="flex flex-col gap-2.5 flex-shrink-0 w-[180px]">
          {/* head card */}
          <div
            className="rounded-[12px] p-3 transition-colors duration-[200ms]"
            style={{
              background: hovered
                ? "rgba(255,255,255,0.025)"
                : "rgba(255,255,255,0.014)",
              border: `1px solid ${hovered ? "rgba(255,255,255,0.055)" : "rgba(255,255,255,0.032)"}`,
            }}
          >
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.08em] text-[#3A3835] mb-2.5">
              Dept. Head
            </p>

            {dept.head ? (
              <>
                <div className="flex items-center gap-2 mb-2">
                  <div
                    className="w-[30px] h-[30px] rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                    style={{
                      background: `${ac}1A`,
                      border: `1px solid ${ac}36`,
                      color: ac,
                    }}
                  >
                    {getInitials(dept.head.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-semibold text-[#D5D0C8] truncate">
                      {dept.head.name}
                    </p>
                    <p className="text-[10px] text-[#46433F]">
                      Head of {dept.name.split(" ")[0]}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Mail size={10} className="text-[#3A3835] flex-shrink-0" />
                  <p className="text-[10.5px] text-[#46433F] truncate">
                    {dept.head.email}
                  </p>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-1.5">
                <div className="w-[28px] h-[28px] rounded-full bg-[#252320] border border-[#2E2C29] flex items-center justify-center flex-shrink-0">
                  <Users size={12} className="text-[#3A3835]" />
                </div>
                <p className="text-[11px] text-[#3A3835]">No head assigned</p>
              </div>
            )}
          </div>

          {/* budget */}
          <div
            className="flex items-center gap-2 px-3 py-2 rounded-[10px] transition-colors duration-[200ms]"
            style={{
              background: hovered
                ? "rgba(255,255,255,0.025)"
                : "rgba(255,255,255,0.014)",
              border: `1px solid ${hovered ? "rgba(255,255,255,0.055)" : "rgba(255,255,255,0.032)"}`,
            }}
          >
            <DollarSign size={12} className="text-[#46433F] flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-[9px] text-[#3A3835] uppercase tracking-wide font-semibold">
                Budget
              </p>
              <p className="text-[12.5px] font-semibold text-[#C0BBB3] truncate">
                {formatBudget(dept.budget)}
              </p>
            </div>
          </div>

          {/* location */}
          <div
            className="flex items-center gap-2 px-3 py-2 rounded-[10px] transition-colors duration-[200ms]"
            style={{
              background: hovered
                ? "rgba(255,255,255,0.025)"
                : "rgba(255,255,255,0.014)",
              border: `1px solid ${hovered ? "rgba(255,255,255,0.055)" : "rgba(255,255,255,0.032)"}`,
            }}
          >
            <MapPin size={12} className="text-[#46433F] flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-[9px] text-[#3A3835] uppercase tracking-wide font-semibold">
                Office
              </p>
              <p className="text-[12.5px] font-semibold text-[#C0BBB3] truncate">
                {dept.location || "—"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── DIVIDER ── */}
      <div
        className="my-4 h-[1px] transition-colors duration-[200ms]"
        style={{ background: hovered ? "#2A2826" : "#242220" }}
      />

      {/* ── BOTTOM ROW ── */}
      <div className="flex items-center justify-between gap-4">
        {/* metadata */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <MetaChip
            icon={<Clock size={10} />}
            label="Updated"
            value={formatDate(dept.updatedAt)}
          />
          <MetaDot />
          <MetaChip
            icon={<Hash size={10} />}
            label="ID"
            value={dept._id.slice(-8).toUpperCase()}
          />
          <MetaDot />
          <MetaChip
            icon={<Users size={10} />}
            label="Capacity"
            value={`${dept.employees} seats`}
          />
          <MetaDot />
          <div className="flex items-center gap-1.5">
            <Gauge size={10} className="text-[#3A3835]" />
            <span className="text-[10.5px] text-[#3A3835]">Utilisation</span>
            <span
              className="text-[10.5px] font-semibold ml-0.5"
              style={{ color: utilizationColor }}
            >
              {utilizationPct}%
            </span>
          </div>
        </div>

        {/* actions — only visible on hover */}
        {/* actions — only visible on hover */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <ActionBtn icon={<Eye size={12} />} label="View" visible={hovered} />
          <ActionBtn
            icon={<Pencil size={12} />}
            label="Edit"
            visible={hovered}
            onClick={(e) => onEdit(dept, e)} // NEW — passes the entity + the click event
          />
          <ActionBtn
            icon={<Archive size={12} />}
            label="Archive"
            visible={hovered}
            danger
          />
          <ActionBtn
            icon={<MoreHorizontal size={12} />}
            label="More"
            visible={hovered}
          />
        </div>
      </div>
    </div>
  );
}

/* ── Loading skeleton ── */
function SkeletonCard() {
  return (
    <div
      className="rounded-[18px] animate-pulse"
      style={{
        background: "#1E1D1B",
        border: "1px solid #252320",
        padding: "22px",
      }}
    >
      <div className="flex items-start gap-5">
        <div className="flex-1">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-[42px] h-[42px] rounded-[12px] bg-[#2A2826]" />
            <div className="flex-1">
              <div className="h-[18px] w-[160px] rounded-[6px] bg-[#2A2826] mb-2" />
              <div className="h-[12px] w-[260px] rounded-[6px] bg-[#252320] mb-1" />
              <div className="h-[12px] w-[180px] rounded-[6px] bg-[#252320]" />
            </div>
          </div>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="w-[82px] h-[76px] rounded-[12px] bg-[#242220]"
              />
            ))}
          </div>
        </div>
        <div className="w-[180px] flex flex-col gap-2.5">
          <div className="h-[90px] rounded-[12px] bg-[#242220]" />
          <div className="h-[40px] rounded-[10px] bg-[#242220]" />
          <div className="h-[40px] rounded-[10px] bg-[#242220]" />
        </div>
      </div>
      <div className="my-4 h-[1px] bg-[#242220]" />
      <div className="h-[12px] w-[340px] rounded-[6px] bg-[#242220]" />
    </div>
  );
}

/* ── Main list component ── */
// replace your existing DepartmentList function with this

function DepartmentList({ onView }: any) {
  const { departments, loading, error, fetchDepartments } = useDepartments();

  const {
    getManagers,
    updateDepartment,
    isSaving,
    error: saveError,
  } = useEditDepartment();

  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [headOptions, setHeadOptions] = useState<
    { id: string; label: string }[]
  >([]);

  async function handleEdit(
    dept: Department,
    e: React.MouseEvent<HTMLButtonElement>,
  ) {
    setEditingDept(dept);
    setAnchorEl(e.currentTarget);
    try {
      const data = await getManagers();
      setHeadOptions(data.managers ?? []);
    } catch {
      setHeadOptions([]);
    }
  }

  function closeEdit() {
    setEditingDept(null);
    setAnchorEl(null);
  }

  async function handleSave(payload: {
    name: string;
    description: string;
    headId: string;
    budget: number;
    status: string;
  }) {
    if (!editingDept) return;
    try {
      await updateDepartment(editingDept._id, payload);
      await fetchDepartments();
      closeEdit();
    } catch {
      // saveError already set by the hook, shown inside the modal
    }
  }

  /* loading / error / empty states — unchanged from your file */
  if (loading && departments.length === 0) {
    return (
      <div className="flex flex-col gap-3">
        {[1, 2, 3].map((i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="flex items-center gap-3 px-4 py-4 rounded-[14px]"
        style={{
          background: "rgba(200,80,80,0.07)",
          border: "1px solid rgba(200,80,80,0.18)",
        }}
      >
        <AlertCircle size={16} className="text-[#C07070] flex-shrink-0" />
        <div>
          <p className="text-[13px] font-medium text-[#C07070]">
            Failed to load departments
          </p>
          <p className="text-[11.5px] text-[#7A5050] mt-0.5">{error}</p>
        </div>
      </div>
    );
  }

  if (departments.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center py-20 rounded-[18px]"
        style={{ background: "#1A1918", border: "1px solid #222020" }}
      >
        <div
          className="w-[44px] h-[44px] rounded-[13px] flex items-center justify-center mb-4"
          style={{
            background: "rgba(109,178,248,0.07)",
            border: "1px solid rgba(109,178,248,0.14)",
          }}
        >
          <Building2 size={18} className="text-[#3A5060]" />
        </div>
        <p className="text-[13.5px] font-medium text-[#3E3C38] mb-1">
          No departments yet
        </p>
        <p className="text-[11.5px] text-[#2E2C29] max-w-[220px] text-center">
          Create your first department to start organising your workforce.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-3">
        {departments.map((dept: Department) => (
          <DepartmentCard
            key={dept._id}
            dept={dept}
            onView={onView}
            onEdit={handleEdit}
          />
        ))}
      </div>

      {editingDept && (
        <EditModal
          isOpen={!!editingDept}
          onClose={closeEdit}
          anchorEl={anchorEl}
          title={`Edit ${editingDept.name}`}
          formId="edit-department-form"
          isSaving={isSaving}
          errorMessage={saveError}
        >
          <EditDepartmentForm
            formId="edit-department-form"
            department={editingDept}
            headOptions={headOptions}
            onSubmit={handleSave}
          />
        </EditModal>
      )}
    </>
  );
}

export default DepartmentList;
