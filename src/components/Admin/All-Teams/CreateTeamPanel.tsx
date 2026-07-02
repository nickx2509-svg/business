"use client";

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
} from "lucide-react";
import { useMemo, useState } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  teams: any[];
  createTeam: (data: { name: string; description?: string }) => Promise<any>;
  approveTeam: (teamId: string) => Promise<void>;
  rejectTeam: (teamId: string) => Promise<void>;
};

type Tab = "CREATE" | "PENDING";

function CreateTeamPanel({
  open,
  onClose,
  teams,
  createTeam,
  approveTeam,
  rejectTeam,
}: Props) {
  const [tab, setTab] = useState<Tab>("CREATE");
  const [teamName, setTeamName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);

  const pendingTeams = useMemo(
    () => teams.filter((t: any) => t.status === "PENDING"),
    [teams],
  );

  async function handleCreateTeam() {
    setError("");
    if (!teamName.trim()) {
      setError("Team name is required.");
      return;
    }
    try {
      setLoading(true);
      await createTeam({
        name: teamName.trim(),
        description: description.trim(),
      });
      setTeamName("");
      setDescription("");
      onClose();
    } catch {
      setError("Failed to create team. Please try again.");
    } finally {
      setLoading(false);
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

  return (
    <>
      <style>{`
        @keyframes panelIn {
          from { opacity: 0; transform: translateY(-12px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes overlayIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .ctp-scroll::-webkit-scrollbar { width: 5px; }
        .ctp-scroll::-webkit-scrollbar-track { background: transparent; }
        .ctp-scroll::-webkit-scrollbar-thumb { background: #2E2E2B; border-radius: 6px; }
      `}</style>

      {/* overlay */}
      <div
        onClick={onClose}
        style={{ animation: "overlayIn 0.18s ease-out" }}
        className="fixed inset-0 bg-black/40 z-40"
      />

      {/* panel */}
      <div
        style={{ animation: "panelIn 0.22s cubic-bezier(0.16,1,0.3,1)" }}
        className="
          fixed top-[100px] right-[36px] z-50
          w-[520px]
          rounded-[24px]
          border border-[#2E2E2B]
          bg-[#181816]
          shadow-[0px_32px_80px_rgba(0,0,0,0.55)]
          overflow-hidden
          flex flex-col
          max-h-[calc(100vh-140px)]
        "
      >
        {/* ── HEADER ── */}
        <div className="px-6 pt-6 pb-5 border-b border-[#242422] flex-shrink-0">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-[40px] h-[40px] rounded-[13px] bg-[rgba(109,178,248,0.10)] border border-[rgba(109,178,248,0.18)] flex items-center justify-center">
                <Building2 size={17} className="text-[#6DB2F8]" />
              </div>
              <div>
                <h2 className="text-[17px] font-semibold text-[#F0EDE8]">
                  Team Workspace
                </h2>
                <p className="text-[12px] text-[#56524C] mt-0.5">
                  Create and manage organisation teams
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-[30px] h-[30px] rounded-[9px] bg-[#222220] border border-[#2E2E2B] flex items-center justify-center text-[#66625D] hover:bg-[#2A2A27] hover:text-[#D5D1CB] transition-all duration-[200ms]"
            >
              <X size={13} />
            </button>
          </div>
        </div>

        {/* ── TABS ── */}
        <div className="px-6 pt-4 pb-0 flex-shrink-0">
          <div className="flex gap-1 p-1 rounded-[13px] bg-[#1E1E1C] border border-[#252522]">
            <TabButton
              active={tab === "CREATE"}
              onClick={() => setTab("CREATE")}
              icon={<Plus size={12} />}
              label="Create Team"
            />
            <TabButton
              active={tab === "PENDING"}
              onClick={() => setTab("PENDING")}
              icon={<Clock size={12} />}
              label="Pending Review"
              badge={pendingTeams.length}
            />
          </div>
        </div>

        {/* ── SCROLLABLE CONTENT ── */}
        <div className="flex-1 min-h-0 overflow-y-auto ctp-scroll px-6 py-5">
          {/* ═══ CREATE TAB ═══ */}
          {tab === "CREATE" && (
            <div className="flex flex-col gap-4">
              {/* team name */}
              <Field label="Team Name" icon={<Users size={12} />} required>
                <input
                  value={teamName}
                  onChange={(e) => {
                    setTeamName(e.target.value);
                    setError("");
                  }}
                  placeholder="e.g. Platform Engineering"
                  className="
                    w-full h-[44px] px-3.5 rounded-[12px]
                    bg-[#1E1E1C] border border-[#2A2A27]
                    text-[13px] text-[#F0EDE8] placeholder:text-[#3E3C38]
                    outline-none focus:border-[#6DB2F8]
                    transition-colors duration-[200ms]
                  "
                />
              </Field>

              {/* description */}
              <Field label="Description" icon={<FileText size={12} />}>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What does this team own or focus on?"
                  rows={4}
                  className="
                    w-full px-3.5 py-3 rounded-[12px]
                    bg-[#1E1E1C] border border-[#2A2A27]
                    text-[13px] text-[#F0EDE8] placeholder:text-[#3E3C38]
                    resize-none outline-none focus:border-[#6DB2F8]
                    transition-colors duration-[200ms] leading-relaxed
                  "
                />
              </Field>

              {/* error */}
              {error && (
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-[10px] bg-[rgba(224,120,120,0.08)] border border-[rgba(224,120,120,0.22)]">
                  <AlertCircle
                    size={13}
                    className="text-[#E07878] flex-shrink-0"
                  />
                  <p className="text-[12px] text-[#E07878]">{error}</p>
                </div>
              )}

              {/* preview chip */}
              {teamName.trim() && (
                <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-[12px] bg-[#1E1E1C] border border-[#252522]">
                  <div className="w-[26px] h-[26px] rounded-[8px] bg-[rgba(109,178,248,0.12)] border border-[rgba(109,178,248,0.22)] flex items-center justify-center text-[10px] font-bold text-[#6DB2F8]">
                    {teamName.trim()[0].toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12px] font-medium text-[#D5D1CB] truncate">
                      {teamName.trim()}
                    </p>
                    <p className="text-[10px] text-[#56524C]">Preview</p>
                  </div>
                </div>
              )}

              {/* create button */}
              <button
                onClick={handleCreateTeam}
                disabled={loading}
                className="
                  mt-1 h-[44px] w-full rounded-[12px]
                  text-[13px] font-semibold
                  flex items-center justify-center gap-2
                  transition-all duration-[200ms]
                  disabled:opacity-50 disabled:cursor-not-allowed
                "
                style={{ background: "#6DB2F8", color: "#0D1117" }}
                onMouseEnter={(e) => {
                  if (!loading) e.currentTarget.style.background = "#82BDFA";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "#6DB2F8";
                }}
              >
                {loading ? (
                  <>
                    <span
                      className="w-[13px] h-[13px] rounded-full border-2 border-[#0D111740]"
                      style={{
                        borderTopColor: "#0D1117",
                        animation: "spin 0.65s linear infinite",
                      }}
                    />
                    Creating…
                  </>
                ) : (
                  <>
                    <Plus size={14} />
                    Create Team
                  </>
                )}
              </button>
            </div>
          )}

          {/* ═══ PENDING TAB ═══ */}
          {tab === "PENDING" && (
            <div className="flex flex-col gap-3">
              {pendingTeams.length === 0 && (
                <div className="flex flex-col items-center justify-center text-center py-14 rounded-[16px] border border-[#222220] bg-[#1A1A18]">
                  <div className="w-[40px] h-[40px] rounded-full bg-[#1E1E1C] border border-[#252522] flex items-center justify-center mb-3">
                    <CheckCircle size={17} className="text-[#3A3A36]" />
                  </div>
                  <p className="text-[13px] font-medium text-[#4E4A45] mb-1">
                    All caught up
                  </p>
                  <p className="text-[11.5px] text-[#3A3836] max-w-[200px]">
                    No pending team requests to review right now.
                  </p>
                </div>
              )}

              {pendingTeams.map((team: any) => (
                <div
                  key={team._id}
                  className="rounded-[16px] border border-[#252522] bg-[#1C1C1A] p-4 transition-colors duration-[200ms] hover:border-[#2E2E2B] hover:bg-[#1E1E1C]"
                >
                  <div className="flex items-start gap-3 mb-3">
                    {/* icon */}
                    <div className="w-[36px] h-[36px] rounded-[11px] bg-[rgba(240,184,90,0.10)] border border-[rgba(240,184,90,0.20)] flex items-center justify-center flex-shrink-0">
                      <Clock size={14} className="text-[#F0B85A]" />
                    </div>

                    {/* meta */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-[13px] font-semibold text-[#F0EDE8] truncate">
                          {team.name}
                        </h3>
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-[rgba(240,184,90,0.10)] text-[#F0B85A] border border-[rgba(240,184,90,0.20)] flex-shrink-0">
                          PENDING
                        </span>
                      </div>
                      {team.description && (
                        <p className="text-[11.5px] text-[#4E4A45] mt-0.5 line-clamp-2">
                          {team.description}
                        </p>
                      )}
                      <div className="flex items-center gap-3 mt-2">
                        <p className="text-[10.5px] text-[#3E3C38]">
                          Requested by manager
                        </p>
                        <span className="w-[3px] h-[3px] rounded-full bg-[#3A3836]" />
                        <p className="text-[10.5px] text-[#3E3C38]">
                          {new Date(team.createdAt).toLocaleDateString(
                            "en-US",
                            {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            },
                          )}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* divider */}
                  <div className="h-[1px] bg-[#222220] mb-3" />

                  {/* actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleReject(team._id)}
                      disabled={
                        rejectingId === team._id || approvingId === team._id
                      }
                      className="
                        flex-1 h-[36px] rounded-[10px]
                        border border-[#2E2A2A]
                        bg-[#1E1A1A]
                        text-[12px] font-medium text-[#A07070]
                        flex items-center justify-center gap-1.5
                        hover:bg-[#252020] hover:text-[#E07878] hover:border-[#3E2A2A]
                        transition-all duration-[200ms]
                        disabled:opacity-40 disabled:cursor-not-allowed
                      "
                    >
                      {rejectingId === team._id ? (
                        <span
                          className="w-[11px] h-[11px] rounded-full border-2 border-[#A0707040]"
                          style={{
                            borderTopColor: "#E07878",
                            animation: "spin 0.65s linear infinite",
                          }}
                        />
                      ) : (
                        <XCircle size={12} />
                      )}
                      Reject
                    </button>

                    <button
                      onClick={() => handleApprove(team._id)}
                      disabled={
                        approvingId === team._id || rejectingId === team._id
                      }
                      className="
                        flex-1 h-[36px] rounded-[10px]
                        text-[12px] font-semibold
                        flex items-center justify-center gap-1.5
                        transition-all duration-[200ms]
                        disabled:opacity-40 disabled:cursor-not-allowed
                      "
                      style={{ background: "#73D29F", color: "#0B1710" }}
                      onMouseEnter={(e) => {
                        if (!approvingId)
                          e.currentTarget.style.background = "#85DBB0";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "#73D29F";
                      }}
                    >
                      {approvingId === team._id ? (
                        <span
                          className="w-[11px] h-[11px] rounded-full border-2 border-[#0B171040]"
                          style={{
                            borderTopColor: "#0B1710",
                            animation: "spin 0.65s linear infinite",
                          }}
                        />
                      ) : (
                        <CheckCircle size={12} />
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

/* ── tab button ── */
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
      className="
        flex-1 h-[38px] rounded-[10px]
        flex items-center justify-center gap-1.5
        text-[12.5px] font-medium
        transition-all duration-[200ms]
      "
      style={{
        background: active ? "#252522" : "transparent",
        color: active ? "#D5D1CB" : "#4E4A45",
        border: active ? "1px solid #2E2E2B" : "1px solid transparent",
      }}
    >
      <span style={{ color: active ? "#6DB2F8" : "#3A3836" }}>{icon}</span>
      {label}
      {badge !== undefined && badge > 0 && (
        <span
          className="min-w-[17px] h-[17px] rounded-full flex items-center justify-center text-[9px] font-semibold px-1"
          style={{
            background: active
              ? "rgba(240,184,90,0.15)"
              : "rgba(240,184,90,0.08)",
            color: "#F0B85A",
            border: "1px solid rgba(240,184,90,0.25)",
          }}
        >
          {badge}
        </span>
      )}
    </button>
  );
}

/* ── field wrapper ── */
function Field({
  label,
  icon,
  required,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#66625D]">
        <span className="text-[#3A3836]">{icon}</span>
        {label}
        {required && <span className="text-[#F0B85A]">*</span>}
      </label>
      {children}
    </div>
  );
}

export default CreateTeamPanel;
