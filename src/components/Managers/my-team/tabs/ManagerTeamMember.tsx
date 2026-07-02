"use client";

import React, { useState } from "react";
import {
  Users,
  Crown,
  User,
  Clock3,
  Mail,
  Calendar,
  Briefcase,
  MoreHorizontal,
  UserPlus,
} from "lucide-react";
import { useTeamMembers } from "../../../../hook/manager/all-teams/useTeamMembers";
import ManagerTeamMemberAdd from "../ManagerTeamMemberAdd";

type Props = { teamId: any };

/* ── helpers ── */
function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

const AVATAR_PALETTE = [
  "#B996FF",
  "#6DB2F8",
  "#73D29F",
  "#F0B85A",
  "#E87B7B",
  "#F8A96D",
];

function getAvatarColor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++)
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

function getStatusStyle(status: string) {
  if (status === "ACTIVE" || status === "Active")
    return {
      bg: "rgba(115,210,159,0.08)",
      text: "#73D29F",
      border: "rgba(115,210,159,0.18)",
      dot: "#73D29F",
      label: "Active",
    };
  if (status === "REMOTE" || status === "Remote")
    return {
      bg: "rgba(109,178,248,0.08)",
      text: "#6DB2F8",
      border: "rgba(109,178,248,0.18)",
      dot: "#6DB2F8",
      label: "Remote",
    };
  return {
    bg: "rgba(232,123,123,0.08)",
    text: "#E87B7B",
    border: "rgba(232,123,123,0.18)",
    dot: "#E87B7B",
    label: "Inactive",
  };
}

function getRoleStyle(role: string) {
  if (role === "Manager" || role === "MANAGER")
    return {
      icon: Crown,
      color: "#F0B85A",
      bg: "rgba(240,184,90,0.08)",
      border: "rgba(240,184,90,0.18)",
      label: "Manager",
    };
  if (role === "Admin" || role === "ADMIN")
    return {
      icon: Users,
      color: "#B996FF",
      bg: "rgba(185,150,255,0.08)",
      border: "rgba(185,150,255,0.18)",
      label: "Admin",
    };
  return {
    icon: User,
    color: "#8A847D",
    bg: "rgba(138,132,125,0.08)",
    border: "rgba(138,132,125,0.18)",
    label: "Member",
  };
}

function timeAgo(d: string | Date) {
  const diff = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

/* ── skeleton ── */
function MemberSkeleton() {
  return (
    <div className="rounded-[18px] border border-[#252522] bg-[#1A1A18] p-5 animate-pulse">
      <div className="flex items-start gap-4">
        <div className="w-[46px] h-[46px] rounded-full bg-[#252522] flex-shrink-0" />
        <div className="flex-1 space-y-2.5">
          <div className="h-[14px] w-[40%] rounded-full bg-[#252522]" />
          <div className="h-[11px] w-[25%] rounded-full bg-[#222220]" />
        </div>
        <div className="w-[60px] h-[24px] rounded-full bg-[#252522]" />
      </div>
      <div className="mt-4 h-[1px] bg-[#222220]" />
      <div className="mt-4 flex gap-6">
        <div className="h-[11px] w-[35%] rounded-full bg-[#222220]" />
        <div className="h-[11px] w-[30%] rounded-full bg-[#222220]" />
      </div>
    </div>
  );
}

/* ── member card ── */
function MemberCard({ member }: { member: any }) {
  const avatarColor = getAvatarColor(member.id || member._id || member.name);
  const statusStyle = getStatusStyle(member.status);
  const roleStyle = getRoleStyle(member.role);
  const RoleIcon = roleStyle.icon;

  return (
    <div
      className="
      group rounded-[18px]
      border border-[#252522] bg-[#1A1A18]
      hover:border-[#2E2E2B] hover:bg-[#1E1E1C]
      transition-all duration-200 p-5
    "
    >
      {/* ── top row ── */}
      <div className="flex items-start gap-4">
        {/* avatar */}
        <div
          style={{
            background: `${avatarColor}18`,
            color: avatarColor,
            borderColor: `${avatarColor}35`,
          }}
          className="w-[46px] h-[46px] rounded-full border-[1.5px] flex items-center justify-center text-[14px] font-bold flex-shrink-0"
        >
          {getInitials(member.name)}
        </div>

        {/* name + role */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-[14px] font-semibold text-[#F5F3EF] truncate">
              {member.name}
            </h3>

            {/* role pill */}
            <div
              className="flex items-center gap-1 px-2 h-[20px] rounded-full text-[9.5px] font-semibold border flex-shrink-0"
              style={{
                background: roleStyle.bg,
                color: roleStyle.color,
                borderColor: roleStyle.border,
              }}
            >
              <RoleIcon size={9} />
              {roleStyle.label}
            </div>
          </div>

          <p className="text-[12px] text-[#66625D] mt-0.5 truncate">
            {member.jobTitle || member.email}
          </p>
        </div>

        {/* status badge */}
        <div
          className="flex items-center gap-1.5 px-2.5 h-[24px] rounded-full text-[10px] font-semibold border flex-shrink-0"
          style={{
            background: statusStyle.bg,
            color: statusStyle.text,
            borderColor: statusStyle.border,
          }}
        >
          <span
            className="w-[5px] h-[5px] rounded-full"
            style={{ background: statusStyle.dot }}
          />
          {statusStyle.label}
        </div>
      </div>

      {/* ── divider ── */}
      <div className="h-[1px] bg-[#212120] my-4" />

      {/* ── meta row ── */}
      <div className="flex items-center gap-5 flex-wrap">
        <div className="flex items-center gap-1.5">
          <Mail size={12} className="text-[#504E4A] flex-shrink-0" />
          <span className="text-[11.5px] text-[#8A847D] truncate max-w-[180px]">
            {member.email}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <Clock3 size={12} className="text-[#504E4A] flex-shrink-0" />
          <span className="text-[11.5px] text-[#66625D]">
            {member.lastActivity ? timeAgo(member.lastActivity) : "No activity"}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <Calendar size={12} className="text-[#504E4A] flex-shrink-0" />
          <span className="text-[11.5px] text-[#66625D]">
            Joined{" "}
            {new Date(member.joined || member.createdAt).toLocaleDateString(
              "en-US",
              { month: "short", year: "numeric" },
            )}
          </span>
        </div>

        {member.jobTitle && (
          <div className="flex items-center gap-1.5">
            <Briefcase size={12} className="text-[#504E4A] flex-shrink-0" />
            <span className="text-[11.5px] text-[#66625D]">
              {member.jobTitle}
            </span>
          </div>
        )}
      </div>

      {/* ── footer ── */}
      <div className="flex items-center justify-end mt-4 gap-2">
        <button
          className="
          h-[28px] px-3 rounded-[8px]
          border border-[#252522]
          text-[11px] font-medium text-[#8A847D]
          flex items-center gap-1.5
          hover:bg-[#252522] hover:text-[#D5D1CB] hover:border-[#2E2E2B]
          transition-all duration-200
        "
        >
          <MoreHorizontal size={12} />
          More
        </button>
        <button
          className="
          h-[28px] px-3 rounded-[8px]
          border border-[#252522]
          text-[11px] font-medium text-[#8A847D]
          hover:bg-[#252522] hover:text-[#D5D1CB] hover:border-[#2E2E2B]
          transition-all duration-200
        "
        >
          View Profile
        </button>
      </div>
    </div>
  );
}

/* ── main component ── */
function ManagerTeamMember({ teamId }: Props) {
  const { loading, members, totalMembers } = useTeamMembers(teamId);
  const [openAddMember, setOpenAddMember] = useState(false);

  /* role breakdown counts */
  const managerCount = members.filter(
    (m: any) => m.role === "Manager" || m.role === "MANAGER",
  ).length;
  const activeCount = members.filter(
    (m: any) => m.status === "ACTIVE" || m.status === "Active",
  ).length;

  return (
    <div className="space-y-4">
      {/* ── HEADER CARD ── */}
      <div className="rounded-[20px] border border-[#252522] bg-[#1A1A18] p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <p className="text-[10px] uppercase tracking-[0.08em] text-[#56524C] font-semibold">
              Team Members
            </p>
            <h2 className="mt-1.5 text-[20px] font-semibold text-[#F5F3EF] leading-tight">
              Workforce Directory
            </h2>
          </div>

          {/* right: stats + add button */}
          <div className="flex items-center gap-3 flex-wrap">
            {/* total members pill */}
            <div
              className="
              flex items-center gap-2 px-3 h-[34px] rounded-[10px]
              bg-[rgba(109,178,248,0.06)] border border-[rgba(109,178,248,0.14)]
            "
            >
              <Users size={13} className="text-[#6DB2F8]" />
              <span className="text-[#6DB2F8] text-[12px] font-medium">
                {totalMembers ?? members.length} total
              </span>
            </div>

            {/* active pill */}
            <div
              className="
              flex items-center gap-2 px-3 h-[34px] rounded-[10px]
              bg-[rgba(115,210,159,0.06)] border border-[rgba(115,210,159,0.14)]
            "
            >
              <span className="w-[5px] h-[5px] rounded-full bg-[#73D29F]" />
              <span className="text-[#73D29F] text-[12px] font-medium">
                {activeCount} active
              </span>
            </div>

            {/* add member — relative so floating panel anchors here */}
            <div className="relative">
              <button
                onClick={() => setOpenAddMember(true)}
                className="
                  h-[34px] px-3.5 rounded-[10px]
                  bg-[#252522] border border-[#2E2E2B]
                  text-[12px] font-medium text-[#D5D1CB]
                  flex items-center gap-2
                  hover:bg-[#2E2E2B] hover:border-[#3A3A37]
                  transition-all duration-200
                "
              >
                <UserPlus size={13} className="text-[#8A847D]" />
                Add Member
              </button>

              <ManagerTeamMemberAdd
                open={openAddMember}
                onClose={() => setOpenAddMember(false)}
                teamId={teamId}
              />
            </div>
          </div>
        </div>

        {/* ── mini stats row ── */}
        {!loading && members.length > 0 && (
          <div className="mt-4 pt-4 border-t border-[#212120] flex items-center gap-6 flex-wrap">
            {[
              { label: "Total", value: members.length, color: "#D5D1CB" },
              { label: "Managers", value: managerCount, color: "#F0B85A" },
              { label: "Active", value: activeCount, color: "#73D29F" },
              {
                label: "Members",
                value: members.length - managerCount,
                color: "#8A847D",
              },
            ].map((s) => (
              <div key={s.label} className="flex flex-col gap-0.5">
                <span
                  className="text-[16px] font-semibold"
                  style={{ color: s.color }}
                >
                  {s.value}
                </span>
                <span className="text-[10px] uppercase tracking-[0.06em] text-[#504E4A] font-medium">
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── MEMBER LIST ── */}
      <div className="space-y-3">
        {loading && [1, 2, 3, 4].map((i) => <MemberSkeleton key={i} />)}

        {!loading && members.length === 0 && (
          <div className="flex flex-col items-center justify-center text-center py-16">
            <div className="w-12 h-12 rounded-full bg-[#1E1E1C] border border-[#252522] flex items-center justify-center mb-4">
              <Users size={18} className="text-[#504E4A]" />
            </div>
            <p className="text-[14px] font-medium text-[#8A847D]">
              No members yet
            </p>
            <p className="text-[12px] text-[#504E4A] mt-1">
              Add your first member to get started
            </p>
            <button
              onClick={() => setOpenAddMember(true)}
              className="
                mt-5 h-[36px] px-4 rounded-[10px]
                bg-[#252522] border border-[#2E2E2B]
                text-[12px] font-medium text-[#D5D1CB]
                flex items-center gap-2
                hover:bg-[#2E2E2B] transition-all duration-200
              "
            >
              <UserPlus size={13} />
              Add First Member
            </button>
          </div>
        )}

        {!loading &&
          members.map((member: any) => (
            <MemberCard key={member.id || member._id} member={member} />
          ))}
      </div>
    </div>
  );
}

export default ManagerTeamMember;
