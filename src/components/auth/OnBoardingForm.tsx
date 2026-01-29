"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, signOut, useSession } from "next-auth/react";

function OnboardingForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // 🔑 GET CREDENTIALS FROM URL
  const email = searchParams.get("email");
  const password = searchParams.get("password");

  const [companyName, setCompanyName] = useState("");
  const [fieldError, setFieldError] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { update } = useSession();

  const handleOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!companyName) {
      setFieldError(true);
      return;
    }

    try {
      setLoading(true);

      // 1️⃣ Create company
      const res = await axios.post("/api/onboarding", { companyName });

      const companyId = res.data.companyId;

      // update by useSession no logout no password just upload

      await update({
        companyId,
      });

      // go to dashboard
      router.replace("/dashboard");
    } catch (error: any) {
      setServerError(
        error?.response?.data?.message ||
          error?.response?.data?.error ||
          "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <form
        onSubmit={handleOnboarding}
        className="w-full max-w-md rounded-2xl p-8"
      >
        <h1 className="text-2xl font-semibold mb-4 text-center">
          Create Your Company
        </h1>

        <input
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          placeholder="Company name"
          className="w-full p-3 border rounded mb-3"
        />

        {serverError && (
          <p className="text-red-500 text-sm mb-3">{serverError}</p>
        )}

        <button
          disabled={loading}
          className="w-full bg-black text-white py-3 rounded"
        >
          {loading ? "Creating..." : "Create Company"}
        </button>
      </form>
    </div>
  );
}

export default OnboardingForm;
