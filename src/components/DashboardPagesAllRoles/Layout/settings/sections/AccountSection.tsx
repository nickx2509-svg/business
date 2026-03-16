"use client";

import { useState } from "react";
import { useUpdateSettings } from "@/hook/useUpdateSettings";
import { SettingsUser } from "@/hook/useSettings";

type Props = { user: SettingsUser | null };

export default function AccountSection({ user }: Props) {
  const [email, setEmail] = useState(user?.email ?? "");
  const [currentPassword, setCurrent] = useState("");
  const [newPassword, setNew] = useState("");
  const { update, loading, error, success } = useUpdateSettings();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-[16px] font-medium text-foreground mb-1">
          Account
        </h2>
        <p className="text-[13px] text-muted">Change your email or password</p>
      </div>

      <div className="h-px" style={{ background: "#2e2e2e" }} />

      {/* email */}
      <div className="flex flex-col gap-2">
        <label
          className="text-[11px] uppercase tracking-wider"
          style={{ color: "#555" }}
        >
          Email
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl text-[13px] text-foreground outline-none"
          style={{ background: "#1a1a1a", border: "1px solid #2e2e2e" }}
        />
      </div>

      <button
        disabled={loading}
        onClick={() => update({ email })}
        className="w-fit px-5 py-2 rounded-lg text-[13px] font-medium disabled:opacity-40 transition-colors"
        style={{
          background: "#1e1640",
          color: "#8b7cf6",
          border: "1px solid #2d2358",
        }}
      >
        {loading ? "Saving..." : "Update Email"}
      </button>

      <div className="h-px" style={{ background: "#2e2e2e" }} />

      {/* password */}
      <div className="flex flex-col gap-3">
        <label
          className="text-[11px] uppercase tracking-wider"
          style={{ color: "#555" }}
        >
          Change Password
        </label>
        <input
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrent(e.target.value)}
          placeholder="Current password"
          className="w-full px-4 py-2.5 rounded-xl text-[13px] text-foreground outline-none"
          style={{ background: "#1a1a1a", border: "1px solid #2e2e2e" }}
        />
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNew(e.target.value)}
          placeholder="New password"
          className="w-full px-4 py-2.5 rounded-xl text-[13px] text-foreground outline-none"
          style={{ background: "#1a1a1a", border: "1px solid #2e2e2e" }}
        />
      </div>

      {error && (
        <p className="text-[12px]" style={{ color: "#c0504f" }}>
          {error}
        </p>
      )}
      {success && (
        <p className="text-[12px]" style={{ color: "#3aaa6e" }}>
          Updated successfully
        </p>
      )}

      <button
        disabled={loading || !currentPassword || !newPassword}
        onClick={() => update({ currentPassword, newPassword })}
        className="w-fit px-5 py-2 rounded-lg text-[13px] font-medium disabled:opacity-40 transition-colors"
        style={{
          background: "#1e1640",
          color: "#8b7cf6",
          border: "1px solid #2d2358",
        }}
      >
        {loading ? "Saving..." : "Update Password"}
      </button>
    </div>
  );
}
