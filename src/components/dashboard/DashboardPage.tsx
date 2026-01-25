"use client";

import React from "react";
import { useMe } from "@/hook/useMe";
import { useCompany } from "@/hook/useCompany";

export default function DashboardHome() {
  const { me, loading: meLoading, error: meError } = useMe();
  const {
    company,
    loading: companyLoading,
    error: companyError,
  } = useCompany();

  // Loading state
  if (meLoading || companyLoading) {
    return (
      <div className="flex items-center justify-center h-full text-white/60">
        Loading dashboard...
      </div>
    );
  }

  // Error state
  if (meError || companyError) {
    return (
      <div className="flex items-center justify-center h-full text-red-400">
        Failed to load dashboard data.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-white">
          Welcome, {me?.name}
        </h1>
        <p className="text-white/60 text-sm mt-1">
          Here is an overview of your workspace
        </p>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Company Card */}
        <div className="border border-white/10 rounded-xl p-6 bg-white/5">
          <h2 className="text-sm font-medium text-white/60 mb-2">Company</h2>
          <p className="text-lg font-semibold text-white">{company?.name}</p>
          <p className="text-sm text-white/50 mt-1">Plan: {company?.plan}</p>
        </div>

        {/* Role Card */}
        <div className="border border-white/10 rounded-xl p-6 bg-white/5">
          <h2 className="text-sm font-medium text-white/60 mb-2">Your Role</h2>
          <p className="text-lg font-semibold text-white">{me?.role}</p>
          <p className="text-sm text-white/50 mt-1">Status: {me?.status}</p>
        </div>
      </div>

      {/* Quick Info Section */}
      <div className="border border-white/10 rounded-xl p-6 bg-white/5">
        <h2 className="text-sm font-medium text-white/60 mb-4">
          Workspace Summary
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p className="text-xs text-white/50">Plan</p>
            <p className="text-sm font-medium text-white">{company?.plan}</p>
          </div>

          <div>
            <p className="text-xs text-white/50">Max Users</p>
            <p className="text-sm font-medium text-white">{company?.maxUser}</p>
          </div>

          <div>
            <p className="text-xs text-white/50">Max Managers</p>
            <p className="text-sm font-medium text-white">
              {company?.maxManager}
            </p>
          </div>

          <div>
            <p className="text-xs text-white/50">Company Status</p>
            <p className="text-sm font-medium text-white">{company?.status}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
