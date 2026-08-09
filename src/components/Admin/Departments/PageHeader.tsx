// PageHeader.tsx
// One reusable header for every workspace page — Department, Team,
// Project, People, Report. Swap `eyebrow`, `title`, `subtitle`, `action`,
// and pass an optional `insight` string for the AI line.
"use client";

import React from "react";
import { Sparkles } from "lucide-react";

interface PageHeaderProps {
  eyebrow: string;
  eyebrowDot?: string; // hex color for the small dot
  title: string;
  subtitle: string;
  action?: React.ReactNode; // the primary CTA button, passed in by the page
  insight?: string; // one AI-generated line, page-level
}

function PageHeader({
  eyebrow,
  eyebrowDot = "#6DB2F8",
  title,
  subtitle,
  action,
  insight,
}: PageHeaderProps) {
  return (
    <div>
      <div className="flex items-start justify-between gap-6 flex-wrap">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-3">
            <div
              className="w-[6px] h-[6px] rounded-full"
              style={{ background: eyebrowDot }}
            />
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#504E4A]">
              {eyebrow}
            </span>
          </div>

          <h1 className="font-heading text-[28px] font-semibold text-[#F5F3EF] tracking-[-0.025em] leading-tight">
            {title}
          </h1>

          <p className="text-[13px] text-[#6B6660] mt-2 font-sans max-w-[720px] leading-6">
            {subtitle}
          </p>
        </div>

        {action && <div className="shrink-0">{action}</div>}
      </div>

      {/* AI insight line — the differentiator. One sentence, not a panel. */}
      {insight && (
        <div
          className="mt-5 px-4 py-3 rounded-[12px] flex items-center gap-2.5"
          style={{
            background: "rgba(158,196,242,0.06)",
            border: "1px solid rgba(158,196,242,0.20)",
          }}
        >
          <Sparkles
            size={14}
            style={{ color: "#9EC4F2" }}
            className="shrink-0"
          />
          <p className="text-[12.5px] text-[#C2BDB6] leading-snug">{insight}</p>
        </div>
      )}
    </div>
  );
}

export default PageHeader;
