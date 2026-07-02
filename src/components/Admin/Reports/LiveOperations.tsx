"use client";

import { AnimatePresence, motion } from "framer-motion";

import {
  X,
  Activity,
  AlertTriangle,
  Users,
  FolderKanban,
  ShieldAlert,
} from "lucide-react";
import { useLiveOperations } from "../../../hook/reports/useLiveOperations";

type Props = {
  selectedFilter: string;

  setSelectedFilter: (value: string) => void;

  onClose: () => void;
};

const getIcon = (type: string) => {
  switch (type) {
    case "People":
      return Users;

    case "Teams":
      return Activity;

    case "Projects":
      return FolderKanban;

    case "Blocked":
      return ShieldAlert;

    default:
      return AlertTriangle;
  }
};

const filters = ["People", "Teams", "Projects", "Blocked"];

function LiveOperations({ selectedFilter, setSelectedFilter, onClose }: Props) {
  const { events, loading, error } = useLiveOperations({
    selectedFilter,
  });
  const filteredEvents =
    selectedFilter === "All"
      ? events
      : events.filter((item: any) => item.type === selectedFilter);

  return (
    <AnimatePresence>
      <motion.div
        initial={{
          opacity: 0,
          scale: 0.98,
          y: 20,
        }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
        }}
        exit={{
          opacity: 0,
          scale: 0.98,
          y: 10,
        }}
        transition={{
          duration: 0.24,
          ease: "easeOut",
        }}
        className="
          fixed

          top-[20px]
          bottom-[20px]
          left-[20px]
          right-[20px]

          z-[100]

          rounded-[34px]

          border border-[#2B2B28]

          bg-[#181816]

          shadow-[0px_40px_120px_rgba(0,0,0,0.55)]

          overflow-hidden
        "
      >
        {/* BACKDROP */}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="
            fixed inset-0

            bg-black/30

            backdrop-blur-[3px]

            -z-10
          "
        />

        {/* HEADER */}

        <div
          className="
            h-[86px]

            px-8

            border-b border-[#2A2A27]

            flex items-center justify-between
          "
        >
          {/* LEFT */}

          <div className="flex items-center gap-4">
            {/* LIVE DOT */}

            <div
              className="
                w-[12px]
                h-[12px]

                rounded-full

                bg-[#7EDBA8]

                animate-pulse

                shadow-[0px_0px_18px_rgba(82,196,138,0.5)]
              "
            />

            {/* TEXT */}

            <div>
              <h2
                className="
                  text-[#F5F3EF]
                  text-[24px]
                  font-semibold

                  tracking-[-0.02em]
                "
              >
                Live Operations
              </h2>

              <p
                className="
                  text-[#77726B]
                  text-[13px]

                  mt-1
                "
              >
                Real-time operational execution feed across the organization.
              </p>
            </div>
          </div>

          {/* RIGHT */}

          <div className="flex items-center gap-3">
            {/* STATUS */}

            <div
              className="
                h-[38px]

                px-4

                rounded-full

                bg-[#222320]

                border border-[#31322F]

                flex items-center gap-2
              "
            >
              <div
                className="
                  w-[7px]
                  h-[7px]

                  rounded-full

                  bg-[#7EDBA8]
                "
              />

              <span
                className="
                  text-[#9CB9A7]
                  text-[12px]
                  font-medium
                "
              >
                Sync Active
              </span>
            </div>

            {/* CLOSE */}

            <button
              onClick={onClose}
              className="
                w-[42px]
                h-[42px]

                rounded-full

                bg-[#232320]

                border border-[#31312E]

                flex items-center justify-center

                hover:bg-[#2B2B28]

                transition-all
              "
            >
              <X size={16} className="text-[#A19B94]" />
            </button>
          </div>
        </div>

        {/* FILTERS */}

        <div
          className="
            px-8
            py-5

            border-b border-[#252522]

            flex items-center gap-2 flex-wrap
          "
        >
          {filters.map((item) => (
            <button
              key={item}
              onClick={() => setSelectedFilter(item)}
              className={`
      h-[38px]
      px-4
      rounded-full
      text-[13px]
      font-medium
      transition-all

      ${
        selectedFilter === item
          ? `
            bg-[#2D3940]
            border border-[#42515A]
            text-[#D6EDF3]
          `
          : `
            bg-[#222220]
            border border-[#2D2D2A]
            text-[#8C867F]
          `
      }
    `}
            >
              {item}
            </button>
          ))}
        </div>

        {/* LIVE FEED */}

        <div
          className="
            p-6

            overflow-y-auto

            h-[calc(100%-145px)]

            flex flex-col gap-3
          "
        >
         {filteredEvents.map((item, index) => {
  const Icon = getIcon(item.type);

            return (
              <motion.div
                key={index}
                initial={{
                  opacity: 0,
                  y: 10,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  delay: index * 0.04,
                }}
                className="
                  rounded-[24px]

                  border border-[#2C2C29]

                  bg-[#20201E]

                  px-5
                  py-5

                  hover:bg-[#252522]

                  transition-all
                "
              >
                <div className="flex items-start gap-4">
                  {/* ICON */}

                  <div
                    className="
    w-[48px]
    h-[48px]

    rounded-[16px]

    border border-[#31312E]

    bg-[#232320]

    flex items-center justify-center

    flex-shrink-0
  "
                  >
                    <Icon size={18} className="text-[#8FC7A8]" />
                  </div>

                  {/* CONTENT */}

                  <div className="flex-1">
                    {/* TOP */}

                    <div className="flex items-center justify-between gap-4">
                      <h3
                        className="
                          text-[#F5F3EF]
                          text-[15px]
                          font-medium

                          leading-[1.5]
                        "
                      >
                        {item.title}
                      </h3>

                      <div
                        className="
                          h-[28px]

                          px-3

                          rounded-full

                          bg-[#252522]

                          border border-[#31312E]

                          flex items-center justify-center

                          flex-shrink-0
                        "
                      >
                        <span
                          className="
                            text-[#AAA39B]
                            text-[11px]
                            font-medium
                          "
                        >
                          {item.type}
                        </span>
                      </div>
                    </div>

                    {/* SUB */}

                    <p
                      className="
                        text-[#8B857D]
                        text-[13px]

                        leading-[1.7]

                        mt-2
                      "
                    >
                      {item.subtitle}
                    </p>

                    {/* FOOTER */}

                    <div className="flex items-center gap-2 mt-4">
                      <div
                        className="
                          w-[6px]
                          h-[6px]

                          rounded-full

                          bg-[#7EDBA8]
                        "
                      />

                      <p
                        className="
                          text-[#6F6A63]
                          text-[12px]
                        "
                      >
                        Live event • Just now
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

export default LiveOperations;
