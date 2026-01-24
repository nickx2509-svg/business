"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

function OnboardingForm() {
  const router = useRouter();

  const [companyName, setCompanyName] = useState("");
  const [fieldError, setFieldError] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();

    setFieldError(false);
    setServerError(null);

    // Frontend validation
    if (!companyName) {
      setFieldError(true);
      return;
    }

    try {
      setLoading(true);

      // 1. Call onboarding API
      const res = await axios.post("/api/onboarding", {
        companyName,
      });

      // 2. On success → go to dashboard
      router.push("/dashboard");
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
    <div className="flex min-h-screen items-center justify-center">
      <form
        onSubmit={handleOnboarding}
        className="w-full max-w-md border border-white/30 rounded-2xl p-8 backdrop-blur-sm"
      >
        <div className="flex flex-col space-y-6">
          {/* Title */}
          <div className="text-center">
            <h1 className="text-3xl font-semibold">Create Your Company</h1>
            <p className="text-sm text-white/60 mt-2">
              Let&apos;s set up your workspace
            </p>
          </div>

          {/* Company Name */}
          <div className="flex flex-col space-y-1">
            <input
              type="text"
              placeholder="Company name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className={`
                w-full px-4 py-3 rounded-xl
                bg-white/10 text-white placeholder-white/60
                border transition-all duration-200
                focus:outline-none focus:bg-white/15
                hover:shadow-md hover:border-white/30
                ${fieldError && !companyName ? "border-red-500" : "border-transparent"}
              `}
            />
            {fieldError && !companyName && (
              <p className="text-red-500 text-xs">Company name is required</p>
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
            {loading ? "Creating Company..." : "Create Company"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default OnboardingForm;
