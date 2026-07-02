"use client";

import { useEffect, useState } from "react";

type Props = {
  open: boolean;
};

function ExportLoader({ open }: Props) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!open) {
      setProgress(0);
      return;
    }

    let value = 0;

    const interval = setInterval(() => {
      value += Math.floor(Math.random() * 12);

      if (value >= 96) {
        value = 96;
      }

      setProgress(value);
    }, 180);

    return () => clearInterval(interval);
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="
        fixed inset-0 z-[60]

        bg-[rgba(0,0,0,0.72)]

        backdrop-blur-md

        flex items-center justify-center
      "
    >
      <div
        className="
          w-[440px]

          rounded-[32px]

          border border-[#2B322D]

          bg-[#161715]

          p-8
        "
      >
        {/* TOP */}

        <div className="flex items-start justify-between">
          <div>
            <h2
              className="
                text-[#F3F4F1]
                text-[24px]
                font-semibold
                tracking-[-0.03em]
              "
            >
              Generating Export
            </h2>

            <p
              className="
                text-[#7D847E]
                text-[13px]

                mt-3

                leading-[1.8]
              "
            >
              Preparing analytics, compiling operational metrics, and generating
              downloadable report.
            </p>
          </div>

          {/* PERCENT */}

          <div
            className="
              text-[#A6D5B8]
              text-[28px]
              font-semibold
              tracking-[-0.04em]
            "
          >
            {progress}%
          </div>
        </div>

        {/* LOADER */}

        <div className="mt-10">
          {/* BAR */}

          <div
            className="
              h-[18px]

              rounded-full

              bg-[#232522]

              overflow-hidden

              relative
            "
          >
            <div
              style={{
                width: `${progress}%`,
              }}
              className="
                h-full

                rounded-full

                bg-[#6FA585]

                transition-all duration-300

                relative
              "
            >
              {/* GLOW */}

              <div
                className="
                  absolute right-0 top-0

                  w-[80px]
                  h-full

                  bg-[rgba(255,255,255,0.14)]

                  blur-[10px]
                "
              />
            </div>
          </div>

          {/* LABELS */}

          <div className="flex items-center justify-between mt-4">
            <span
              className="
                text-[#6F766F]
                text-[12px]
              "
            >
              Export Engine
            </span>

            <span
              className="
                text-[#91B29B]
                text-[12px]
                font-medium
              "
            >
              Processing
            </span>
          </div>
        </div>

        {/* FOOTER */}

        <div
          className="
            mt-8

            rounded-[18px]

            border border-[#2A312C]

            bg-[#1D211E]

            px-4
            py-4

            flex items-center justify-between
          "
        >
          <div>
            <p
              className="
                text-[#DCE6DD]
                text-[13px]
                font-medium
              "
            >
              Workforce Analytics Report
            </p>

            <p
              className="
                text-[#6E756F]
                text-[12px]

                mt-1
              "
            >
              PDF export generation in progress
            </p>
          </div>

          <div
            className="
              w-[10px]
              h-[10px]

              rounded-full

              bg-[#7EDBA8]

              animate-pulse
            "
          />
        </div>
      </div>
    </div>
  );
}

export default ExportLoader;
