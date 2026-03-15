// app/accept-invite/page.tsx
"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";

export default function AcceptInvitePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAccept() {
    if (!name.trim() || !password.trim()) {
      setError("Name and password are required");
      return;
    }

    if (!token) {
      setError("Invalid invite link");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      await axios.post("/api/accept-invite", {
        token,
        name: name.trim(),
        password: password.trim(),
      });

      router.push("/auth/login");
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to accept invite");
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "#212121" }}
      >
        <p className="text-[13px]" style={{ color: "#c0504f" }}>
          Invalid invite link
        </p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: "#212121" }}
    >
      <div
        className="w-full max-w-sm rounded-xl p-8 flex flex-col gap-5"
        style={{ background: "#242424", border: "1px solid #2e2e2e" }}
      >
        <div>
          <h1 className="text-[18px] font-medium text-foreground">
            Accept invitation
          </h1>
          <p className="text-[13px] text-muted mt-1">
            Create your account to join the team
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full px-4 py-2.5 rounded-xl text-[13px] text-foreground outline-none"
            style={{ background: "#1a1a1a", border: "1px solid #2e2e2e" }}
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a password"
            className="w-full px-4 py-2.5 rounded-xl text-[13px] text-foreground outline-none"
            style={{ background: "#1a1a1a", border: "1px solid #2e2e2e" }}
            onKeyDown={(e) => e.key === "Enter" && handleAccept()}
          />
        </div>

        {error && (
          <p className="text-[12px]" style={{ color: "#c0504f" }}>
            {error}
          </p>
        )}

        <button
          disabled={loading}
          onClick={handleAccept}
          className="w-full py-2.5 rounded-xl text-[13px] font-medium disabled:opacity-40 transition-colors"
          style={{
            background: "#1e1640",
            color: "#8b7cf6",
            border: "1px solid #2d2358",
          }}
        >
          {loading ? "Joining..." : "Join Team"}
        </button>
      </div>
    </div>
  );
}
