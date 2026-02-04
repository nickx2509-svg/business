"use client";

import { useCompany } from "@/hook/useCompany";
import { useMe } from "@/hook/useMe";
import { useMembership } from "@/hook/useMembership";

export default function DashboardHome() {
  const { me, loading: meLoading, error: meError } = useMe();
  const {
    company,
    loading: companyLoading,
    error: companyError,
  } = useCompany();

  const {
    member,
    error: MembershipError,
    loading: MembershipLoading,
  } = useMembership();
  return (
    <>
      <div className="p-4 mt-5 flex-col gap-4">
        <h1 className="text-4xl font-bold ml-10">{company?.name}</h1>
        <h1 className="text-4xl font-bold ml-10">{me?.name}</h1>
      </div>
    </>
  );
}
