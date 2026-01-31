"use client";

import { useState, useEffect } from "react";
import { Chrome } from "lucide-react";
import axios from "axios";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

type Props = {
  onFocus: () => void;
};

const RegisterForm = ({ onFocus }: Props) => {
  const router = useRouter();

  // 🧾 Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // 🎭 Reveal password after name + email
  useEffect(() => {
    setShowPassword(!!name.trim() && !!email.trim());
  }, [name, email]);

  // 🚀 Register handler
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!name || !email || !password) {
      setServerError("All fields are required");
      return;
    }

    try {
      setLoading(true);

      // 1️⃣ Create user (GLOBAL identity only)
      await axios.post("/api/auth/register", {
        name,
        email,
        password,
      });

      // 2️⃣ Auto login
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (res?.error) {
        setServerError("Login failed after registration");
        return;
      }

      // ✅ ALWAYS go to dashboard
      // middleware decides onboarding vs dashboard
      router.replace("/dashboard");
    } catch (err: any) {
      setServerError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <form
        onSubmit={handleRegister}
        className="w-full max-w-md bg-black border border-white/10 rounded-xl p-6 space-y-4"
      >
        <h1 className="text-2xl font-semibold text-white text-center">
          Create Account
        </h1>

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

        {/* Name */}
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onFocus={onFocus}
          placeholder="Your name"
          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white"
        />

        {/* Email */}
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onFocus={onFocus}
          placeholder="Email"
          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white"
        />

        {/* Password */}
        {showPassword && (
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onFocus={onFocus}
            placeholder="Password"
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white"
          />
        )}

        {/* Error */}
        {serverError && (
          <p className="text-sm text-red-500 text-center">{serverError}</p>
        )}

        {/* Submit */}
        <button
          disabled={loading}
          className="w-full py-2 bg-white text-black rounded font-medium disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create Account"}
        </button>
      </form>
    </div>
  );
};

export default RegisterForm;
