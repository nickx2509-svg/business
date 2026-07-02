"use client";

import { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./header/Header";

export default function DashboardShell({
  children,
  role,
  userName,
}: {
  children: React.ReactNode;
  role: string;
  userName: string;
}) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      <Sidebar
        role={role}
        userName={userName}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      <div
        className={`transition-all duration-300 ${
          collapsed ? "ml-[82px]" : "ml-[260px]"
        }`}
      >
        <Header />

        <main className="p-5">{children}</main>
      </div>
    </>
  );
}
