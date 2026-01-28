"use client";

import { useCompany } from "@/hook/useCompany";
import { useUsers } from "@/hook/useUsers";
import { useMe } from "@/hook/useMe";
import {
  Building2,
  Users,
  Crown,
  Shield,
  UserIcon,
  Calendar,
  CreditCard,
} from "lucide-react";
import Link from "next/link";

function CompanyPage() {
  const {
    company,
    loading: companyLoading,
    error: companyError,
  } = useCompany();

  const {
    users: allUsers = [], // always safe
    loading: usersLoading,
  } = useUsers();

  const { users: currentUser } = useMe();

  if (companyLoading || usersLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-white/10 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (companyError) {
    return (
      <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-6 text-red-400">
        {companyError}
      </div>
    );
  }

  if (!company) {
    return (
      <div className="bg-black border border-white/10 rounded-lg p-12 text-center">
        <Building2 className="w-12 h-12 text-gray-600 mx-auto mb-4" />
        <p className="text-gray-400">No company found</p>
      </div>
    );
  }

  // Stats
  const totalUsers = allUsers.length;
  const totalAdmins = allUsers.filter((u) => u.role === "ADMIN").length;
  const totalManagers = allUsers.filter((u) => u.role === "MANAGER").length;
  const totalEmployees = allUsers.filter((u) => u.role === "EMPLOYEE").length;

  const recentUsers = allUsers.slice(0, 5);
  const isAdmin = currentUser?.role === "ADMIN";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Company</h1>
        <p className="text-gray-400 text-sm">Overview of your organization</p>
      </div>

      {/* Company Info */}
      <div className="bg-black border border-white/10 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Building2 className="w-5 h-5 text-white" />
            <h2 className="text-white font-semibold">Company Information</h2>
          </div>
          {isAdmin && (
            <button className="px-3 py-1.5 text-sm bg-white/5 hover:bg-white/10 border border-white/10 rounded-md text-white">
              Edit
            </button>
          )}
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-gray-400 text-sm mb-1">Name</p>
            <p className="text-white font-medium">{company.name}</p>
          </div>

          <div>
            <p className="text-gray-400 text-sm mb-1">Plan</p>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-md">
              <CreditCard className="w-4 h-4 text-blue-400" />
              <span className="text-blue-400 text-sm font-medium">
                {company.plan || "Free"}
              </span>
            </div>
          </div>

          <div>
            <p className="text-gray-400 text-sm mb-1">Status</p>
            <span className="inline-block px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-md text-green-400 text-sm">
              Active
            </span>
          </div>

          <div>
            <p className="text-gray-400 text-sm mb-1">Created At</p>
            <div className="flex items-center gap-2 text-gray-200">
              <Calendar className="w-4 h-4 text-gray-500" />
              <span className="text-sm">
                {new Date(company.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          <div className="md:col-span-2">
            <p className="text-gray-400 text-sm mb-1">Company ID</p>
            <code className="text-xs bg-white/5 px-3 py-1 rounded border border-white/10 text-gray-300 font-mono">
              {company._id}
            </code>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Users" value={totalUsers} icon={<Users />} />
        <StatCard title="Admins" value={totalAdmins} icon={<Crown />} />
        <StatCard title="Managers" value={totalManagers} icon={<Shield />} />
        <StatCard
          title="Employees"
          value={totalEmployees}
          icon={<UserIcon />}
        />
      </div>

      {/* Recent Users */}
      <div className="bg-black border border-white/10 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <h2 className="text-white font-semibold">Recent Members</h2>
          <Link
            href="/dashboard/users"
            className="text-sm text-blue-400 hover:underline"
          >
            View all
          </Link>
        </div>

        {recentUsers.length === 0 ? (
          <div className="p-10 text-center text-gray-500">No users yet</div>
        ) : (
          <div className="divide-y divide-white/10">
            {recentUsers.map((user) => (
              <div
                key={user._id}
                className="px-6 py-4 flex items-center justify-between hover:bg-white/5"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
                    {user.image ? (
                      <img
                        src={user.image}
                        alt={user.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <span className="text-white text-sm font-semibold">
                        {user.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="text-white text-sm font-medium">
                      {user.name}
                    </p>
                    <p className="text-gray-400 text-xs">{user.email}</p>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                    user.role === "ADMIN"
                      ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                      : user.role === "MANAGER"
                        ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                        : "bg-white/10 text-gray-300 border border-white/10"
                  }`}
                >
                  {user.role}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default CompanyPage;

// 🟢 Small reusable stat card (keeps code short & clean)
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
    <div className="bg-black border border-white/10 rounded-lg p-5">
      <div className="text-gray-400 mb-2 flex items-center gap-2">
        <span className="text-white/70">{icon}</span>
        <span className="text-sm">{title}</span>
      </div>
      <p className="text-3xl font-bold text-white">{value}</p>
    </div>
  );
}
