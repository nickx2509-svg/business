"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMe } from "@/hook/useMe";
import { useCompany } from "@/hook/useCompany";

export default function DashboardHome() {
  const router = useRouter();

  // ===============================
  // 🔑 SESSION / IDENTITY
  // ===============================
  const { me, loading: meLoading, error: meError } = useMe();
  const {
    company,
    loading: companyLoading,
    error: companyError,
  } = useCompany();

  // ===============================
  // ⏳ LOADING STATE
  // ===============================
  if (meLoading || companyLoading) {
    return (
      <div className="flex items-center justify-center h-full text-white/60">
        Loading dashboard...
      </div>
    );
  }

  // ===============================
  // ❌ ERROR STATE
  // ===============================
  if (meError || companyError || !me || !company) {
    return (
      <div className="flex items-center justify-center h-full text-red-400">
        Failed to load dashboard data.
      </div>
    );
  }

  // ===============================
  // 🧩 UI
  // ===============================
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-white">
          Welcome, {me.name}
        </h1>
        <p className="text-white/60 text-sm mt-1">
          Here is an overview of your workspace
        </p>
      </div>

      {/* Main Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Company */}
        <div className="border border-white/10 rounded-xl p-6 bg-white/5">
          <h2 className="text-sm font-medium text-white/60 mb-2">Company</h2>
          <p className="text-lg font-semibold text-white">{company.name}</p>
          <p className="text-sm text-white/50 mt-1">
            Plan: {company.plan || "Free"}
          </p>
        </div>

        {/* Role */}
        <div className="border border-white/10 rounded-xl p-6 bg-white/5">
          <h2 className="text-sm font-medium text-white/60 mb-2">Your Role</h2>
          <p className="text-lg font-semibold text-white">{me.role}</p>
          <p className="text-sm text-white/50 mt-1">Status: {me.status}</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="border border-white/10 rounded-xl p-6 bg-white/5">
        <h2 className="text-sm font-medium text-white/60 mb-4">
          Quick Actions
        </h2>

        <div className="flex flex-wrap gap-4">
          <Link
            href="/dashboard/company"
            className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-md text-white text-sm"
          >
            View Company
          </Link>

          {/* 🔐 ROLE-BASED UI */}
          {(me.role === "ADMIN" || me.role === "MANAGER") && (
            <Link
              href="/dashboard/users"
              className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-md text-white text-sm"
            >
              Manage Users
            </Link>
          )}
        </div>
      </div>

      {/* Account Summary */}
      <div className="border border-white/10 rounded-xl p-6 bg-white/5">
        <h2 className="text-sm font-medium text-white/60 mb-4">
          Account Summary
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          <div>
            <p className="text-xs text-white/50">Plan</p>
            <p className="text-sm font-medium text-white">
              {company.plan || "Free"}
            </p>
          </div>

          <div>
            <p className="text-xs text-white/50">Role</p>
            <p className="text-sm font-medium text-white">{me.role}</p>
          </div>

          <div>
            <p className="text-xs text-white/50">Member Since</p>
            <p className="text-sm font-medium text-white">
              {me.createdAt ? new Date(me.createdAt).toLocaleDateString() : "-"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
