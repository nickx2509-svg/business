"use client";

import { useState } from "react";
import { useUpdateSettings } from "@/hook/useUpdateSettings";
import { SettingsUser } from "@/hook/useSettings";

type Props = { user: SettingsUser | null };

export default function ProfileSection({ user }: Props) {
  const [name, setName] = useState(user?.name ?? "");
  const { update, loading, error, success } = useUpdateSettings();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-[16px] font-medium text-foreground mb-1">
          Profile
        </h2>
        <p className="text-[13px] text-muted">Update your display name</p>
      </div>

      <div className="h-px w-full" style={{ background: "#2e2e2e" }} />

      <div className="flex flex-col gap-2">
        <label
          className="text-[11px] uppercase tracking-wider"
          style={{ color: "#555" }}
        >
          Full Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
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
          Name updated
        </p>
      )}

      <button
        disabled={loading || !name.trim()}
        onClick={() => update({ name })}
        className="w-fit px-5 py-2 rounded-lg text-[13px] font-medium disabled:opacity-40 transition-colors"
        style={{
          background: "#1e1640",
          color: "#8b7cf6",
          border: "1px solid #2d2358",
        }}
      >
        {loading ? "Saving..." : "Save Changes"}
      </button>
    </div>
  );
}
