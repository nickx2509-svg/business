"use client";

import { useCompany } from "@/hook/useCompany";
import { useMe } from "@/hook/useMe";
import { HoverEffect } from "../ui/card-hover-effect";

export default function DashboardHome() {
  const { me } = useMe();
  const { company } = useCompany();

  const kpiCard = [
    {
      title: "Total Employee",
      description: `${company?.maxUser || 0} employee in your company`,
      link: "/dashboard/users",
    },
    {
      title: "Total Manager",
      description: `${company?.maxManager || 0} Manager in your company`,
      link: "/dashboard/users",
    },
    {
      title: "Active Today",
      description: `Total Active Today coming soon..`,
      link: "/dashboard",
    },
    {
      title: "Worksforce Health",
      description: `Worksforce Health coming soon..`,
      link: "/dashboard",
    },
  ];

  return (
    <>
      <div className="mt-4 ml-7 space-y-10">
        <h1 className="text-4xl font-sans">{company?.name}</h1>
        <p className="text-2xl text-[var(--text-secondary)]">
          welcome back {me?.name}
        </p>
        <p className="text-sm text-[var(--text-secondary)]">
          Here’s what’s happening in your company today.
        </p>
      </div>
      <div className="max-w-full">
        <HoverEffect items={kpiCard} />
      </div>
    </>
  );
}
