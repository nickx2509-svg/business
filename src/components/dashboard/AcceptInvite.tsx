"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import axios from "axios";
import { signIn, useSession } from "next-auth/react";

function AcceptInvitePage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const router = useRouter();
  const { update } = useSession();

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-500">
        Invalid invite token
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // 1️⃣ Accept invite
      const res = await axios.post("/api/accept-invite", {
        token,
        name,
        password,
      });

      const { email, companyId, role } = res.data;

      if (!companyId || !role) {
        throw new Error("Invalid invite response");
      }

      // 2️⃣ Login (NO redirect)
      const login = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (login?.error) {
        throw new Error("Login failed");
      }

      // 3️⃣ 🔑 Update active session context
      await update({
        companyId,
        role,
      });

      // 4️⃣ Go to dashboard
      router.replace("/dashboard/users");
    } catch (err: any) {
      setError(err?.response?.data?.error || err.message || "Invite failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-black border border-white/10 rounded-xl p-6 space-y-4"
      >
        <h1 className="text-xl font-semibold text-white">Accept Invitation</h1>

        {error && (
          <div className="text-sm text-red-500 bg-red-500/10 p-2 rounded">
            {error}
          </div>
        )}

        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full name"
          required
          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white"
        />

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          required
          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white"
        />

        <button
          disabled={loading}
          className="w-full py-2 bg-white text-black rounded font-medium disabled:opacity-50"
        >
          {loading ? "Creating account..." : "Accept Invite"}
        </button>
      </form>
    </div>
  );
}

export default AcceptInvitePage;
