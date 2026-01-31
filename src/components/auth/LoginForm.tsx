"use client";

import { useState } from "react";
import { Chrome } from "lucide-react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

function LoginForm() {
  const router = useRouter();

  // 🧾 Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 🚀 Login handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!email || !password) {
      setServerError("Email and password are required");
      return;
    }

    try {
      setLoading(true);

      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (res?.error) {
        setServerError("Invalid email or password");
        return;
      }

      router.replace("/dashboard");
    } catch {
      setServerError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md bg-black border border-white/10 rounded-xl p-6 space-y-4"
      >
        <h1 className="text-2xl font-semibold text-white text-center">Login</h1>

        {/* Google */}
        <button
          type="button"
          onClick={() => signIn("google")}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-white/20 rounded-lg text-white hover:bg-white/5"
        >
          <Chrome className="w-4 h-4" />
          Continue with Google
        </button>

        <div className="h-px bg-white/10" />

        {/* Email */}
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white"
        />

        {/* Password */}
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white"
        />

        {/* Error */}
        {serverError && (
          <p className="text-sm text-red-500 text-center">{serverError}</p>
        )}

        {/* Submit */}
        <button
          disabled={loading}
          className="w-full py-2 bg-white text-black rounded font-medium disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}

export default LoginForm;
