// app/accept-invite/page.tsx

"use client";

import { redirect, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import axios from "axios";

export default function AcceptInvitePage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const router = useRouter();

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!token) {
    return (
      <div className="p-10 text-red-500">Invalid or missing invite token.</div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setError(null);

    try {
      const res = await axios.post("/api/accept-invite", {
        token,
        name,
        password,
      });

      router.push("/dashboard/users");
      setSuccess("Account created successfully! You can now login.");
    } catch (err: any) {
      const message = err?.response?.data?.error || "Failed to accept invite";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-black min-h-screen flex items-center justify-center">
      <div className="min-w-2xl mx-auto  p-6 bg-black border border-white/10 rounded-lg">
        <h1 className="text-xl font-bold text-white mb-4">Accept Invitation</h1>

        {error && <div className="mb-4 text-sm text-red-500">{error}</div>}

        {success ? (
          <div className="text-green-500">{success}</div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Full Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white rounded"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white rounded"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-white text-black rounded font-medium"
            >
              {loading ? "Creating account..." : "Accept Invite"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
