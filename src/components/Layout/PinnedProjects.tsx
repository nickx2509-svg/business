"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { usePinned } from "../../hook/projects/useProjects";

export default function PinnedProjects({ slug }: { slug: string }) {
  const items = usePinned();
  const path = usePathname();
  const [open, setOpen] = useState(true);
  if (!items.length) return null;
  return (
    <section aria-label="Pinned" className="mt-4">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="group/l flex h-7 w-full items-center gap-1 rounded-md px-2.5 text-left text-[12.5px] text-[#7E7E7E] hover:text-[#D2D2D2]">
        <span className="flex-1">Pinned</span><ChevronDown size={13} className={`opacity-0 transition-all group-hover/l:opacity-100 ${open ? "" : "-rotate-90"}`} />
      </button>
      {open && (
        <ul className="space-y-0.5">
          {items.map((p) => {
            const href = `/${slug}/projects/${p.id}`;
            const on = path === href;
            return (
              <li key={p.id}>
                <Link href={href} aria-current={on ? "page" : undefined} title={p.name} className={`flex h-[34px] items-center gap-3 rounded-lg px-2.5 text-[14px] transition-colors hover:bg-[#303030] ${on ? "bg-white/[0.10] text-white" : "text-[#D2D2D2] hover:text-white"}`}>
                  <i className="ml-1 h-1.5 w-1.5 shrink-0 rounded-sm bg-[#7F7A69]" /><span className="truncate">{p.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}