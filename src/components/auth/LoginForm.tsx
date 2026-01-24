"use client";

import { useState, useEffect } from "react";
import { Chrome } from "lucide-react";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

function LoginForm() {
  const router = useRouter();
  const { data: session, status } = useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [fieldError, setFieldError] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);

  // 🔹 After login, watch session and redirect based on companyId
  useEffect(() => {
    if (loginSuccess && status === "authenticated") {
      const companyId = session?.user?.companyId;

      if (!companyId) {
        router.push("/onboarding");
      } else {
        router.push("/dashboard");
      }
    }
  }, [loginSuccess, status, session, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    setFieldError(false);
    setServerError(null);

    if (!email || !password) {
      setFieldError(true);
      return;
    }

    try {
      setLoading(true);

      const result = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (result?.error) {
        setServerError("Invalid email or password");
        return;
      }

      // 🔹 Mark login as successful
      setLoginSuccess(true);
    } catch (error) {
      setServerError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center">
      {/* Title */}
      <div>
        <h1 className="text-4xl font-semibold tracking-tight">
          Login to Your Account
        </h1>
      </div>

      {/* Form */}
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md mt-16 backdrop-blur-sm border border-white/30 rounded-2xl"
      >
        <div className="flex flex-col space-y-4 p-6">
          {/* Google Login */}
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

          {/* Email */}
          <div className="flex flex-col space-y-1">
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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

          {/* Password */}
          <div className="flex flex-col space-y-1">
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
            {loading ? "Logging in..." : "Login"}
          </button>

          {/* Bottom Register Link */}
          <div className="text-center text-sm text-white/60 mt-2">
            Don&apos;t have an account?{" "}
            <a
              href="/auth/register"
              className="text-white underline hover:text-white/80"
            >
              Register
            </a>
          </div>
        </div>
      </form>
    </div>
  );
}

export default LoginForm;
