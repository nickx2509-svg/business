"use client";

import { useState } from "react";
import { X } from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
  onGenerate: (format: string) => void;
};

function ExportReportModal({ open, onClose, onGenerate }: Props) {
  const [selectedFormat, setSelectedFormat] = useState("PDF");

  if (!open) return null;

  const formats = ["PDF", "Excel", "CSV"];

  return (
    <div
      className="
        fixed inset-0 z-50
        bg-[rgba(0,0,0,0.55)]
        backdrop-blur-sm
        flex items-center justify-center
      "
    >
      <div
        className="
          w-[430px]
          rounded-[30px]
          border border-[#2A2A27]
          bg-[#1B1B19]
          p-7
          shadow-[0_20px_80px_rgba(0,0,0,0.45)]
        "
      >
        {/* TOP */}

        <div className="flex items-start justify-between">
          <div>
            <h2
              className="
                text-[#F5F3EF]
                text-[24px]
                font-semibold
                tracking-[-0.02em]
              "
            >
              Export Reports
            </h2>

            <p
              className="
                text-[#7B756D]
                text-[13px]
                mt-2
                max-w-[260px]
                leading-relaxed
              "
            >
              Generate and export reports in your preferred file format.
            </p>
          </div>

          <button
            onClick={onClose}
            className="
              w-[40px]
              h-[40px]
              rounded-[12px]
              hover:bg-[#252522]
              transition-colors
              flex items-center justify-center
            "
          >
            <X size={16} className="text-[#8A847D]" />
          </button>
        </div>

        {/* FORMAT */}

        <div className="flex gap-3 mt-8">
          {formats.map((item) => (
            <button
              key={item}
              onClick={() => setSelectedFormat(item)}
              className={`
                flex-1
                h-[52px]
                rounded-[16px]
                border
                text-[14px]
                font-medium
                transition-all duration-200

                ${
                  selectedFormat === item
                    ? `
                      bg-[#2C313A]
                      border-[#495160]
                      text-[#F5F3EF]
                      shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]
                    `
                    : `
                      bg-[#222220]
                      border-[#31312E]
                      text-[#9C968D]
                      hover:bg-[#282825]
                      hover:text-[#C7C1B8]
                    `
                }
              `}
            >
              {item}
            </button>
          ))}
        </div>

        {/* BUTTON */}

        <button
          onClick={() => onGenerate(selectedFormat)}
          className="
            mt-8
            w-full
            h-[56px]

            rounded-[18px]

            bg-[#2E3440]
            border border-[#414958]

            text-[#E8EAED]
            text-[14px]
            font-semibold

            hover:bg-[#353C49]

            transition-all duration-200
          "
        >
          Generate Export
        </button>
      </div>
    </div>
  );
}

export default ExportReportModal;
