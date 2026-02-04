"use client";

import { useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#010201] text-[#ffffff]">
      <Sidebar expanded={expanded} setExpanded={setExpanded} />

      <main
        className={`transition-all duration-300 flex-1 p-6
          ${expanded ? "ml-0" : "ml-0"}`}
      >
        {children}
      </main>
    </div>
  );
}
