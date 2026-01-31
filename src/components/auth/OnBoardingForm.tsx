"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

function OnboardingForm() {
  const router = useRouter();

  // ===============================
  // 🔐 SESSION UPDATE FUNCTION
  // ===============================
  const { update } = useSession();

  // ===============================
  // 🧾 FORM STATE
  // ===============================
  const [companyName, setCompanyName] = useState("");
  const [fieldError, setFieldError] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // ===============================
  // 🚀 SUBMIT HANDLER
  // ===============================
  const handleOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();

    // -------------------------------
    // 1️⃣ CLIENT VALIDATION
    // -------------------------------
    if (!companyName.trim()) {
      setFieldError(true);
      return;
    }

    try {
      setLoading(true);
      setServerError(null);

      // -------------------------------
      // 2️⃣ CREATE COMPANY (BACKEND)
      // -------------------------------
      const res = await axios.post("/api/onboarding", {
        companyName: companyName.trim(),
      });

      const companyId = res.data.companyId;

      // -------------------------------
      // 3️⃣ 🔑 SET ACTIVE COMPANY CONTEXT
      // THIS IS CRITICAL
      // -------------------------------
      await update({
        companyId,
        role: "ADMIN", // 👈 REQUIRED (membership role)
      });

      // -------------------------------
      // 4️⃣ REDIRECT TO DASHBOARD
      // -------------------------------
      router.replace("/dashboard");
    } catch (error: any) {
      setServerError(
        error?.response?.data?.error ||
          error?.response?.data?.message ||
          "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  };

  // ===============================
  // 🧩 UI
  // ===============================
  return (
    <div className="flex min-h-screen items-center justify-center">
      <form
        onSubmit={handleOnboarding}
        className="w-full max-w-md rounded-2xl p-8 border"
      >
        <h1 className="text-2xl font-semibold mb-4 text-center">
          Create Your Company
        </h1>

        {/* Company Name */}
        <input
          value={companyName}
          onChange={(e) => {
            setCompanyName(e.target.value);
            setFieldError(false);
          }}
          placeholder="Company name"
          className={`w-full p-3 border rounded mb-3 ${
            fieldError ? "border-red-500" : ""
          }`}
        />

        {/* Server Error */}
        {serverError && (
          <p className="text-red-500 text-sm mb-3">{serverError}</p>
        )}

        {/* Submit */}
        <button
          disabled={loading}
          className="w-full bg-black text-white py-3 rounded disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create Company"}
        </button>
      </form>
    </div>
  );
}

export default OnboardingForm;
