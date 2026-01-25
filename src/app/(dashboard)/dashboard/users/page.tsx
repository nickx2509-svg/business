import UserTable from "@/components/dashboard/UserTable";

export default function UsersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Users</h1>
        <p className="text-gray-400">Manage your company team members</p>
      </div>
      <UserTable />
    </div>
  );
}
