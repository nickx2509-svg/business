"use client";

import React, { useState } from "react";
import axios from "axios";
import { useMembership } from "@/hook/useMembership";
import {
  Users,
  Crown,
  Shield,
  User as UserIcon,
  UserPlus,
  X,
} from "lucide-react";

function UserTable() {
  const { member, loading, error } = useMembership();

  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"EMPLOYEE" | "MANAGER">(
    "EMPLOYEE",
  );
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviteSuccess, setInviteSuccess] = useState<string | null>(null);

  // ===============================
  // 🔹 ROLE ICON (FROM MEMBERSHIP)
  // ===============================
  const getRoleIcon = (role: string) => {
    switch (role) {
      case "ADMIN":
        return <Crown className="w-4 h-4 text-yellow-500" />;
      case "MANAGER":
        return <Shield className="w-4 h-4 text-blue-500" />;
      default:
        return <UserIcon className="w-4 h-4 text-gray-500" />;
    }
  };

  const getRoleBadge = (role: string) => {
    const styles = {
      ADMIN: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
      MANAGER: "bg-blue-500/10 text-blue-500 border-blue-500/20",
      EMPLOYEE: "bg-gray-500/10 text-gray-400 border-gray-500/20",
    };
    return styles[role as keyof typeof styles] || styles.EMPLOYEE;
  };

  // ===============================
  // 🔹 STATUS FROM MEMBERSHIP
  // ===============================
  const getStatusBadge = (status: string) => {
    const styles = {
      ACTIVE: "bg-green-500/10 text-green-500 border-green-500/20",
      INVITED: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    };
    return styles[status as keyof typeof styles] || styles.ACTIVE;
  };

  // ===============================
  // 🔹 INVITE HANDLER (UNCHANGED)
  // ===============================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setInviteLoading(true);
    setInviteError(null);
    setInviteSuccess(null);

    try {
      await axios.post("/api/invite-link", {
        email: inviteEmail,
        role: inviteRole,
      });

      setInviteSuccess("Invite sent successfully!");
      setInviteEmail("");
      setInviteRole("EMPLOYEE");
      setShowInviteForm(false);
    } catch (err: any) {
      const message =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        "Failed to send invite";
      setInviteError(message);
    } finally {
      setInviteLoading(false);
    }
  };

  // ===============================
  // 🔹 STATES
  // ===============================
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-white/10 border-t-white rounded-full animate-spin" />
          <p className="text-gray-400">Loading users...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-6">
        <p className="text-red-500 text-center">{error}</p>
      </div>
    );
  }

  // ===============================
  // 🔹 UI
  // ===============================
  return (
    <div className="space-y-4">
      {/* Invite Form (UNCHANGED UI) */}
      {showInviteForm && (
        <div className="bg-black border border-white/10 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Invite User</h3>
            <button
              onClick={() => setShowInviteForm(false)}
              className="text-gray-400 hover:text-white"
              disabled={inviteLoading}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {inviteError && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-sm text-red-500">
                {inviteError}
              </div>
            )}

            {inviteSuccess && (
              <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3 text-sm text-green-500">
                {inviteSuccess}
              </div>
            )}

            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="user@example.com"
              required
              disabled={inviteLoading}
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white"
            />

            <select
              value={inviteRole}
              onChange={(e) =>
                setInviteRole(e.target.value as "EMPLOYEE" | "MANAGER")
              }
              disabled={inviteLoading}
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white"
            >
              <option value="EMPLOYEE">Employee</option>
              <option value="MANAGER">Manager</option>
            </select>

            <button
              type="submit"
              disabled={inviteLoading}
              className="w-full px-4 py-2 bg-white text-black rounded-lg"
            >
              {inviteLoading ? "Sending..." : "Send Invite"}
            </button>
          </form>
        </div>
      )}

      {/* User Table */}
      <div className="bg-black border border-white/10 rounded-lg overflow-hidden">
        <div className="bg-white/5 border-b border-white/10 px-6 py-4 flex justify-between">
          <div className="flex items-center gap-3">
            <Users className="w-6 h-6 text-white" />
            <h2 className="text-xl font-bold text-white">Company Users</h2>
          </div>
          <button
            onClick={() => setShowInviteForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white text-black rounded-lg"
          >
            <UserPlus className="w-4 h-4" />
            Invite User
          </button>
        </div>

        <table className="w-full">
          <tbody className="divide-y divide-white/10">
            {member.map((m: any) => (
              <tr key={m._id}>
                <td className="px-6 py-4 text-gray-400">{m.user.name}</td>
                <td className="px-6 py-4 text-gray-400">{m.user.email}</td>

                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg border text-xs ${getRoleBadge(
                      m.role,
                    )}`}
                  >
                    {getRoleIcon(m.role)}
                    {m.role}
                  </span>
                </td>

                <td className="px-6 py-4">
                  <span
                    className={`px-3 py-1 rounded-lg border text-xs ${getStatusBadge(
                      m.status,
                    )}`}
                  >
                    {m.status}
                  </span>
                </td>

                <td className="px-6 py-4 text-gray-400">
                  {new Date(m.joinedAt || m.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default UserTable;
