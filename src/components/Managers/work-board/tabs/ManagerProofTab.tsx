"use client";

import React from "react";
import {
  FileCheck,
  User,
  Calendar,
  Flag,
  Link2,
  Github,
  ImageIcon,
  CheckCircle2,
  XCircle,
} from "lucide-react";

function ManagerProofTab() {
  return (
    <div className="space-y-6">
      {/* HEADER */}

      <div
        className="
          rounded-[24px]
          border border-[#32322F]
          bg-[#262624]
          p-6
        "
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[#E8A030] text-[11px] uppercase tracking-[0.08em]">
              Proof Submission
            </p>

            <h2 className="mt-2 text-[22px] font-semibold text-[#F5F3EF]">
              Landing Page Redesign
            </h2>
          </div>

          <div
            className="
              h-[40px]
              px-4
              rounded-full

              bg-[rgba(232,160,48,0.12)]
              border border-[rgba(232,160,48,0.20)]

              flex items-center gap-2
            "
          >
            <FileCheck size={14} className="text-[#E8A030]" />

            <span className="text-[#E8A030] text-[13px] font-medium">
              Awaiting Review
            </span>
          </div>
        </div>
      </div>

      {/* EMPLOYEE INFO */}

      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-[20px] border border-[#32322F] bg-[#262624] p-5">
          <User size={16} className="text-[#6DB2F8]" />

          <p className="mt-3 text-[#7D7871] text-[11px] uppercase">Employee</p>

          <h3 className="mt-2 text-[#F5F3EF] font-medium">Riya Sharma</h3>
        </div>

        <div className="rounded-[20px] border border-[#32322F] bg-[#262624] p-5">
          <Calendar size={16} className="text-[#52C48A]" />

          <p className="mt-3 text-[#7D7871] text-[11px] uppercase">Submitted</p>

          <h3 className="mt-2 text-[#F5F3EF] font-medium">Today · 4:12 PM</h3>
        </div>

        <div className="rounded-[20px] border border-[#32322F] bg-[#262624] p-5">
          <Flag size={16} className="text-[#E86060]" />

          <p className="mt-3 text-[#7D7871] text-[11px] uppercase">Priority</p>

          <h3 className="mt-2 text-[#F5F3EF] font-medium">HIGH</h3>
        </div>
      </div>

      {/* SUMMARY */}

      <div
        className="
          rounded-[24px]
          border border-[#32322F]
          bg-[#262624]
          p-6
        "
      >
        <h3 className="text-[#F5F3EF] text-[16px] font-semibold">
          Completion Summary
        </h3>

        <p className="mt-4 text-[#B7B1AA] text-[14px] leading-relaxed">
          Redesigned landing page hero section, rebuilt pricing components,
          improved mobile responsiveness and optimized Lighthouse performance
          score from 71 to 94.
        </p>
      </div>

      {/* LINKS */}

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-[20px] border border-[#32322F] bg-[#262624] p-5">
          <div className="flex items-center gap-2">
            <Github size={16} className="text-[#6DB2F8]" />

            <span className="text-[#F5F3EF] font-medium">
              Github Repository
            </span>
          </div>

          <p className="mt-4 text-[#6DB2F8] text-[13px] break-all">
            github.com/company/project
          </p>
        </div>

        <div className="rounded-[20px] border border-[#32322F] bg-[#262624] p-5">
          <div className="flex items-center gap-2">
            <Link2 size={16} className="text-[#52C48A]" />

            <span className="text-[#F5F3EF] font-medium">Live Preview</span>
          </div>

          <p className="mt-4 text-[#52C48A] text-[13px] break-all">
            app.company.com
          </p>
        </div>
      </div>

      {/* SCREENSHOT */}

      <div
        className="
          rounded-[24px]
          border border-[#32322F]
          bg-[#262624]
          p-6
        "
      >
        <div className="flex items-center gap-2">
          <ImageIcon size={16} className="text-[#A8D2FF]" />

          <h3 className="text-[#F5F3EF] font-semibold">Submitted Evidence</h3>
        </div>

        <div
          className="
            mt-5
            h-[260px]
            rounded-[18px]
            bg-[#232320]
            border border-[#343431]
          "
        />
      </div>

      {/* REVIEW NOTES */}

      <div
        className="
          rounded-[24px]
          border border-[#32322F]
          bg-[#262624]
          p-6
        "
      >
        <h3 className="text-[#F5F3EF] font-semibold">Manager Review Notes</h3>

        <textarea
          placeholder="Write feedback..."
          className="
            mt-4
            w-full
            h-[140px]

            rounded-[18px]

            bg-[#21211F]

            border border-[#343431]

            p-4

            text-[#F5F3EF]

            resize-none
            outline-none
          "
        />
      </div>

      {/* ACTIONS */}

      <div className="flex gap-4">
        <button
          className="
            h-[46px]
            px-5

            rounded-[16px]

            bg-[rgba(82,196,138,0.10)]
            border border-[rgba(82,196,138,0.20)]

            text-[#7EDBA8]

            flex items-center gap-2
          "
        >
          <CheckCircle2 size={18} />
          Approve
        </button>

        <button
          className="
            h-[46px]
            px-5

            rounded-[16px]

            bg-[rgba(232,96,96,0.10)]
            border border-[rgba(232,96,96,0.20)]

            text-[#FF7373]

            flex items-center gap-2
          "
        >
          <XCircle size={18} />
          Reject
        </button>
      </div>
    </div>
  );
}

export default ManagerProofTab;
