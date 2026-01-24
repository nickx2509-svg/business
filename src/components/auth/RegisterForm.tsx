"use client";

import { useState, useEffect } from "react";
import { Chrome } from "lucide-react";
import axios from "axios";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

type Props = {
  onFocus: () => void;
  borderWidth?: string;
  borderRadius?: string;
  borderColor?: string;
};

const RegisterForm = ({
  onFocus,
  borderWidth = "1px",
  borderRadius = "20px",
  borderColor = "rgba(255,255,255,0.3)",
}: Props) => {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [fieldError, setFieldError] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 🔹 Controls when password field is shown
  const [showPassword, setShowPassword] = useState(false);

  // 🔹 When both name & email are filled, reveal password smoothly
  useEffect(() => {
    if (name.trim() !== "" && email.trim() !== "") {
      setShowPassword(true);
    } else {
      setShowPassword(false);
    }
  }, [name, email]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    setFieldError(false);
    setServerError(null);

    // Frontend validation
    if (!name || !email || !password) {
      setFieldError(true);
      return;
    }

    try {
      setLoading(true);

      // 1. Register
      await axios.post("/api/auth/register", {
        name,
        email,
        password,
      });

      // 2. Auto login
      const result = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (result?.error) {
        setServerError("Auto login failed. Please login manually.");
        return;
      }

      // 3. Redirect to onboarding
      router.push("/onboarding");
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "Something went wrong";

      setServerError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center">
      {/* Title */}
      <div>
        <h1 className="text-4xl font-semibold tracking-tight">
          Create Your Account
        </h1>
      </div>

      {/* Form */}
      <form
        onSubmit={handleRegister}
        className="w-full max-w-md mt-16 backdrop-blur-sm"
        style={{
          border: `${borderWidth} solid ${borderColor}`,
          borderRadius: borderRadius,
        }}
      >
        <div className="flex flex-col space-y-4 p-6">
          {/* Google Button */}
          <button
            type="button"
            onClick={() => signIn("google")}
            className="
              w-full
              flex items-center justify-center gap-3
              px-8 py-3
              rounded-xl
              border border-white/30
              bg-black/5
              text-white
              font-medium
              transition-all duration-200
              hover:bg-black 
              hover:border-black
              hover:shadow-md
            "
          >
            <Chrome className="w-5 h-5" />
            <span>Continue with Google</span>
          </button>

          {/* Divider */}
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-white/20" />
            <span className="text-xs text-white/50">or</span>
            <div className="h-px flex-1 bg-white/20" />
          </div>

          {/* Name */}
          <div className="flex flex-col space-y-1">
            <input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onFocus={onFocus}
              className={`
                w-full px-4 py-3 rounded-xl
                bg-white/10 text-white placeholder-white/60
                border transition-all duration-200
                focus:outline-none focus:bg-white/15
                hover:shadow-md hover:border-white/30
                ${fieldError && !name ? "border-red-500" : "border-transparent"}
              `}
            />
            {fieldError && !name && (
              <p className="text-red-500 text-xs">Name is required</p>
            )}
          </div>

          {/* Email */}
          <div className="flex flex-col space-y-1">
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onFocus={onFocus}
              className={`
                w-full px-4 py-3 rounded-xl
                bg-white/10 text-white placeholder-white/60
                border transition-all duration-200
                focus:outline-none focus:bg-white/15
                hover:shadow-md hover:border-white/30
                ${fieldError && !email ? "border-red-500" : "border-transparent"}
              `}
            />
            {fieldError && !email && (
              <p className="text-red-500 text-xs">Email is required</p>
            )}
          </div>

          {/* 🔹 Password Field with Smooth Reveal Animation */}
          <div
            className={`
              overflow-hidden
              transition-all duration-500 ease-in-out
              ${showPassword ? "max-h-40 opacity-100 mt-2" : "max-h-0 opacity-0 mt-0"}
            `}
          >
            <div className="flex flex-col space-y-1">
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={onFocus}
                className={`
                  w-full px-4 py-3 rounded-xl
                  bg-white/10 text-white placeholder-white/60
                  border transition-all duration-200
                  focus:outline-none focus:bg-white/15
                  hover:shadow-md hover:border-white/30
                  ${fieldError && !password ? "border-red-500" : "border-transparent"}
                `}
              />
              {fieldError && !password && (
                <p className="text-red-500 text-xs">Password is required</p>
              )}
            </div>
          </div>

          {/* Backend Error */}
          {serverError && (
            <p className="text-red-500 text-sm text-center">{serverError}</p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="
              w-full mt-4 px-8 py-3 rounded-xl
              bg-white text-black font-semibold
              transition-all duration-200
              hover:bg-gray-200 hover:shadow-lg
              disabled:opacity-60 disabled:cursor-not-allowed
            "
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default RegisterForm;
