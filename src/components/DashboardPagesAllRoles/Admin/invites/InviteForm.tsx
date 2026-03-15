"use client";

import { useState } from "react";
import axios from "axios";

type Props = {
  onSuccess: () => void;
};

export default function InviteForm({ onSuccess }: Props) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"MANAGER" | "EMPLOYEE">("EMPLOYEE");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit() {
    if (!email.trim()) {
      setError("Email is required");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      await axios.post(
        "/api/invite-link",
        { email: email.trim().toLowerCase(), role },
        { withCredentials: true },
      );

      setSuccess(true);
      setEmail("");
      onSuccess();
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to send invite");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="rounded-xl p-5 flex flex-col gap-4"
      style={{ background: "#242424", border: "1px solid #2e2e2e" }}
    >
      <p className="text-[13px] font-medium text-foreground">Send invite</p>

      <div className="flex gap-3">
        {/* email */}
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@company.com"
          className="flex-1 px-4 py-2.5 rounded-xl text-[13px] text-foreground outline-none"
          style={{
            background: "#1a1a1a",
            border: "1px solid #2e2e2e",
          }}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
        />

        {/* role selector */}
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as "MANAGER" | "EMPLOYEE")}
          className="px-3 py-2.5 rounded-xl text-[13px] text-foreground outline-none cursor-pointer"
          style={{
            background: "#1a1a1a",
            border: "1px solid #2e2e2e",
          }}
        >
          <option value="EMPLOYEE">Employee</option>
          <option value="MANAGER">Manager</option>
        </select>

        {/* send button */}
        <button
          disabled={loading}
          onClick={handleSubmit}
          className="px-5 py-2.5 rounded-xl text-[13px] font-medium disabled:opacity-40 transition-colors shrink-0"
          style={{
            background: "#1e1640",
            color: "#8b7cf6",
            border: "1px solid #2d2358",
          }}
        >
          {loading ? "Sending..." : "Send Invite"}
        </button>
      </div>

      {error && (
        <p className="text-[12px]" style={{ color: "#c0504f" }}>
          {error}
        </p>
      )}

      {success && (
        <p className="text-[12px]" style={{ color: "#3aaa6e" }}>
          Invite sent successfully
        </p>
      )}
    </div>
  );
}
