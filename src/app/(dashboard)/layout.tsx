import Sidebar from "@/components/dashboard/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex bg-black">
      {/* sidebar */}
      <aside className="w-20 border-r">
        {" "}
        <Sidebar />{" "}
      </aside>

      {/* content */}
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
