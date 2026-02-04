"use client";

import { useCompany } from "@/hook/useCompany";
import { useMembership } from "@/hook/useMembership";
import { useMe } from "@/hook/useMe";
import {
  Building2,
  Users,
  Crown,
  Shield,
  User as UserIcon,
  Calendar,
  CreditCard,
  ArrowUpRight,
  BadgeCheck,
} from "lucide-react";
import Link from "next/link";

function CompanyPage() {
  const {
    company,
    loading: companyLoading,
    error: companyError,
  } = useCompany();

  const {
    member = [],
    loading: membersLoading,
    error: membersError,
  } = useMembership();

  const { me: currentUser, loading: meLoading } = useMe();

  if (companyLoading || membersLoading || meLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-white/10 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (companyError || membersError || !company) {
    return (
      <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-6 text-red-400">
        Failed to load company data
      </div>
    );
  }

  // Stats
  const totalUsers = member.length;
  const totalAdmins = member.filter((m) => m.role === "ADMIN").length;
  const totalManagers = member.filter((m) => m.role === "MANAGER").length;
  const totalEmployees = member.filter((m) => m.role === "EMPLOYEE").length;

  const recentMembers = member.slice(0, 5);
  const isAdmin = currentUser?.role === "ADMIN";

  return (
    <div className="space-y-10">
      {/* ===== PAGE HEADER ===== */}
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Company</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Manage your organization identity, members, and subscription plan.
        </p>
      </div>

      {/* ===== COMPANY OVERVIEW GRID ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Company Info */}
        <div className="lg:col-span-2 rounded-xl bg-[var(--background-secondary)] border border-[var(--border-subtle)] overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Building2 className="w-5 h-5 text-white" />
              <h2 className="font-semibold">Company Information</h2>
            </div>

            {isAdmin && (
              <button
                disabled
                className="px-3 py-1.5 text-sm bg-white/5 hover:bg-white/10 border border-white/10 rounded-md text-white disabled:opacity-60 disabled:cursor-not-allowed"
              >
                Edit (Soon)
              </button>
            )}
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-xs text-[var(--text-secondary)] mb-1">
                Company Name
              </p>
              <p className="text-lg font-medium">{company.name}</p>
            </div>

            <div>
              <p className="text-xs text-[var(--text-secondary)] mb-1">
                Status
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-green-500/10 border border-green-500/20">
                <BadgeCheck className="w-4 h-4 text-green-400" />
                <span className="text-sm font-medium text-green-400">
                  Active
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs text-[var(--text-secondary)] mb-1">Plan</p>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-500/10 border border-blue-500/20">
                <CreditCard className="w-4 h-4 text-blue-400" />
                <span className="text-sm font-medium text-blue-400">
                  {company.plan}
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs text-[var(--text-secondary)] mb-1">
                Created At
              </p>
              <div className="flex items-center gap-2 text-sm text-white/90">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span>{new Date(company.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Plan Card */}
        <div className="rounded-xl bg-[var(--background-secondary)] border border-[var(--border-subtle)] p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold">Plan & Limits</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Subscription details and usage limits.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--text-secondary)]">Current Plan</span>
              <span className="font-medium">{company.plan}</span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--text-secondary)]">Team Members</span>
              <span className="font-medium">{totalUsers} / 25</span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--text-secondary)]">Projects</span>
              <span className="font-medium">3 / 10</span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--text-secondary)]">Storage</span>
              <span className="font-medium">1.2 GB / 5 GB</span>
            </div>
          </div>

          <button
            disabled
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-500/20 border border-blue-500/30 text-blue-300 font-medium text-sm hover:bg-blue-500/30 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Upgrade Plan (Soon)
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ===== STATS ===== */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Users"
          value={totalUsers}
          icon={<Users className="w-5 h-5" />}
        />
        <StatCard
          title="Admins"
          value={totalAdmins}
          icon={<Crown className="w-5 h-5" />}
        />
        <StatCard
          title="Managers"
          value={totalManagers}
          icon={<Shield className="w-5 h-5" />}
        />
        <StatCard
          title="Employees"
          value={totalEmployees}
          icon={<UserIcon className="w-5 h-5" />}
        />
      </div>

      {/* ===== RECENT MEMBERS ===== */}
      <div className="rounded-xl bg-[var(--background-secondary)] border border-[var(--border-subtle)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div>
            <h2 className="font-semibold">Recent Members</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Latest people added to your organization.
            </p>
          </div>

          <Link
            href="/dashboard/users"
            className="text-sm text-blue-400 hover:underline"
          >
            View all
          </Link>
        </div>

        {recentMembers.length === 0 ? (
          <div className="p-10 text-center text-[var(--text-secondary)]">
            No members yet
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {recentMembers.map((m) => (
              <div
                key={m._id}
                className="px-6 py-4 flex items-center justify-between hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center border border-white/10 overflow-hidden">
                    {m.user.image ? (
                      <img
                        src={m.user.image}
                        alt={m.user.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-white text-sm font-semibold">
                        {m.user.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="text-white text-sm font-medium">
                      {m.user.name}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {m.user.email}
                    </p>
                  </div>
                </div>

                <RoleBadge role={m.role} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default CompanyPage;

/* ===================================================
   🔹 COMPONENTS
=================================================== */

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl bg-[var(--background-secondary)] border border-[var(--border-subtle)] p-5">
      <div className="flex items-center gap-2 text-[var(--text-secondary)]">
        <span className="text-white/80">{icon}</span>
        <span className="text-sm">{title}</span>
      </div>

      <p className="text-3xl font-semibold mt-3">{value}</p>
    </div>
  );
}

function RoleBadge({ role }: { role: string }) {
  if (role === "ADMIN") {
    return (
      <span className="px-3 py-1 rounded-md text-xs font-semibold bg-yellow-500/10 border border-yellow-500/20 text-yellow-300">
        ADMIN
      </span>
    );
  }

  if (role === "MANAGER") {
    return (
      <span className="px-3 py-1 rounded-md text-xs font-semibold bg-blue-500/10 border border-blue-500/20 text-blue-300">
        MANAGER
      </span>
    );
  }

  return (
    <span className="px-3 py-1 rounded-md text-xs font-semibold bg-white/10 border border-white/10 text-gray-300">
      EMPLOYEE
    </span>
  );
}
