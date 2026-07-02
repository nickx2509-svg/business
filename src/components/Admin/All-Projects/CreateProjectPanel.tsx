"use client";

import { AnimatePresence, motion } from "framer-motion";

import { FolderKanban, X, CalendarRange } from "lucide-react";

import { useState } from "react";

import { useCreateProject } from "../../../hook/projects/useCreateProject";
import { useProjectApproval } from "../../../hook/projects/useProjectApproval";

type Props = {
  open: boolean;

  onClose: () => void;
};

function CreateProjectPanel({ open, onClose }: Props) {
  // ==========================================
  // HOOK
  // ==========================================

  const { createProject, loading } = useCreateProject();

  // ==========================================
  // STATE
  // ==========================================

  const [title, setTitle] = useState("");

  const [description, setDescription] = useState("");

  const [priority, setPriority] = useState<
    "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
  >("MEDIUM");

  const [timeline, setTimeline] = useState("3 Months");

  const [tab, setTab] = useState("CREATE");

  const [customTimeline, setCustomTimeline] = useState(false);

  const [startMonth, setStartMonth] = useState("");

  const [endMonth, setEndMonth] = useState("");

  // ==========================================
  // DATA
  // ==========================================

  const priorities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

  const timelines = ["1 Month", "3 Months", "6 Months", "1 Year", "Custom"];

  // ==========================================
  // CREATE PROJECT
  // ==========================================

  async function handleCreate() {
    try {
      if (!title.trim()) {
        alert("Project title required");

        return;
      }

      if (customTimeline && (!startMonth || !endMonth)) {
        alert("Please select start and end date");

        return;
      }

      await createProject({
        title,

        description,

        priority,

        startDate: startMonth || undefined,

        endDate: endMonth || undefined,
      });

      alert("Project submitted successfully");

      // RESET

      setTitle("");

      setDescription("");

      setPriority("MEDIUM");

      setTimeline("3 Months");

      setCustomTimeline(false);

      setStartMonth("");

      setEndMonth("");

      onClose();
    } catch (error) {
      console.log(error);

      alert("Failed to create project");
    }
  }

  const { projects, approveProject, rejectProject } = useProjectApproval();
  // ==========================================
  // JSX
  // ==========================================

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* BACKDROP */}

          <motion.div
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="
              fixed inset-0

              bg-black/40
              backdrop-blur-[4px]

              z-40
            "
          />

          {/* PANEL */}

          <motion.div
            layoutId="create-project-workspace"
            initial={{
              opacity: 0,
              scale: 0.96,
              y: 20,
            }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              scale: 0.96,
              y: 10,
            }}
            transition={{
              duration: 0.22,
              ease: "easeOut",
            }}
            className="
              fixed
              top-[90px]
              right-[30px]

              w-[540px]

              max-h-[calc(100vh-120px)]

              overflow-y-auto

              z-50

              rounded-[30px]

              border border-[#3A3A36]

              bg-[rgba(38,38,36,0.96)]

              backdrop-blur-xl

              shadow-[0px_30px_80px_rgba(0,0,0,0.45)]

              overflow-hidden
            "
          >
            {/* HEADER */}

            <div
              className="
                px-8
                pt-8
                pb-6

                border-b border-[#2D2D2A]

                flex items-start justify-between
              "
            >
              {/* LEFT */}

              <div className="flex items-start gap-4">
                <div
                  className="
                    w-[58px]
                    h-[58px]

                    rounded-[20px]

                    bg-[rgba(124,141,255,0.12)]

                    border border-[rgba(124,141,255,0.22)]

                    flex items-center justify-center
                  "
                >
                  <FolderKanban size={24} className="text-[#AEB8FF]" />
                </div>

                <div>
                  <h2
                    className="
                      text-[28px]
                      font-semibold
                      text-[#F5F3EF]
                    "
                  >
                    Strategic Project
                  </h2>

                  <p className="text-[#7D7871] text-[14px] mt-2">
                    Create and manage operational initiatives.
                  </p>
                </div>
              </div>

              {/* CLOSE */}

              <button
                onClick={onClose}
                className="
                  w-[42px]
                  h-[42px]

                  rounded-full

                  bg-[#2A2A27]

                  border border-[#343431]

                  flex items-center justify-center
                "
              >
                <X size={16} className="text-[#A19B94]" />
              </button>
            </div>

            {/* TABS */}

            <div className="px-8 pt-6">
              <div
                className="
                  h-[54px]

                  rounded-[18px]

                  bg-[#262624]

                  p-1

                  flex
                "
              >
                {/* CREATE */}

                <button
                  onClick={() => setTab("CREATE")}
                  className={`
                    flex-1

                    rounded-[14px]

                    text-[13px]
                    font-medium

                    transition-all

                    ${
                      tab === "CREATE"
                        ? `
                          bg-[rgba(124,141,255,0.16)]

                          border border-[rgba(124,141,255,0.24)]

                          text-[#AEB8FF]
                        `
                        : "text-[#7D7871]"
                    }
                  `}
                >
                  Create Project
                </button>

                {/* REQUESTS */}

                <button
                  onClick={() => setTab("REQUESTS")}
                  className={`
                    flex-1

                    rounded-[14px]

                    text-[13px]
                    font-medium

                    transition-all

                    ${
                      tab === "REQUESTS"
                        ? `
                          bg-[rgba(82,196,138,0.14)]

                          border border-[rgba(82,196,138,0.22)]

                          text-[#7EDBA8]
                        `
                        : "text-[#7D7871]"
                    }
                  `}
                >
                  Project Requests
                </button>
              </div>
            </div>

            {/* CONTENT */}

            <div className="p-8">
              {/* TITLE */}

              <div className="mb-8">
                <h3
                  className="
                    text-[22px]
                    font-semibold
                    text-[#F5F3EF]
                  "
                >
                  {tab === "CREATE" ? "Project Workspace" : "Manager Requests"}
                </h3>

                <p
                  className="
                    text-[#7D7871]
                    text-[13px]

                    mt-2
                  "
                >
                  {tab === "CREATE"
                    ? "Build strategic initiatives and long-term execution plans."
                    : "Review strategic project requests from managers."}
                </p>
              </div>

              {/* ===================================== */}
              {/* CREATE TAB */}
              {/* ===================================== */}

              {tab === "CREATE" && (
                <div className="flex flex-col gap-6">
                  {/* TITLE */}

                  <div>
                    <p className="text-[#7D7871] text-[12px] mb-3">
                      PROJECT TITLE
                    </p>

                    <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="AI Workforce Expansion"
                      className="
                        w-full
                        h-[62px]

                        rounded-[20px]

                        bg-[#262624]

                        border border-[#343431]

                        px-5

                        text-[#F5F3EF]
                        text-[15px]

                        outline-none

                        focus:border-[rgba(124,141,255,0.30)]
                      "
                    />
                  </div>

                  {/* DESCRIPTION */}

                  <div>
                    <p className="text-[#7D7871] text-[12px] mb-3">
                      STRATEGIC GOAL
                    </p>

                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe long-term execution vision..."
                      className="
                        w-full
                        h-[140px]

                        rounded-[22px]

                        bg-[#262624]

                        border border-[#343431]

                        p-5

                        text-[#F5F3EF]
                        text-[14px]

                        resize-none

                        outline-none

                        focus:border-[rgba(124,141,255,0.30)]
                      "
                    />
                  </div>

                  {/* PRIORITY */}

                  <div>
                    <p className="text-[#7D7871] text-[12px] mb-3">PRIORITY</p>

                    <div className="flex gap-2 flex-wrap">
                      {priorities.map((item) => {
                        const active = priority === item;

                        return (
                          <button
                            key={item}
                            onClick={() => setPriority(item as any)}
                            className={`
                                h-[42px]
                                px-4

                                rounded-[14px]

                                border

                                text-[12px]
                                font-medium

                                transition-all

                                ${
                                  active
                                    ? `
                                      bg-[rgba(124,141,255,0.16)]

                                      border-[rgba(124,141,255,0.26)]

                                      text-[#AEB8FF]
                                    `
                                    : `
                                      bg-[#2A2A27]

                                      border-[#343431]

                                      text-[#7D7871]
                                    `
                                }
                              `}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* TIMELINE */}

                  <div>
                    <p className="text-[#7D7871] text-[12px] mb-3">TIMELINE</p>

                    <div className="flex gap-2 flex-wrap">
                      {timelines.map((item) => {
                        const active = timeline === item;

                        return (
                          <button
                            key={item}
                            onClick={() => {
                              setTimeline(item);

                              setCustomTimeline(item === "Custom");
                            }}
                            className={`
                                h-[42px]
                                px-4

                                rounded-[14px]

                                border

                                text-[12px]
                                font-medium

                                transition-all

                                ${
                                  active
                                    ? `
                                      bg-[rgba(82,196,138,0.14)]

                                      border-[rgba(82,196,138,0.22)]

                                      text-[#7EDBA8]
                                    `
                                    : `
                                      bg-[#2A2A27]

                                      border-[#343431]

                                      text-[#7D7871]
                                    `
                                }
                              `}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>

                    {/* CUSTOM */}

                    {customTimeline && (
                      <div className="mt-5 flex flex-col gap-4">
                        {/* START */}

                        <div
                          className="
                            rounded-[22px]

                            border border-[rgba(82,196,138,0.18)]

                            bg-[rgba(82,196,138,0.06)]

                            p-5
                          "
                        >
                          <div className="flex items-center gap-2 mb-3">
                            <CalendarRange
                              size={16}
                              className="text-[#7EDBA8]"
                            />

                            <p className="text-[#7EDBA8] text-[12px] font-medium">
                              START DATE
                            </p>
                          </div>

                          <input
                            type="date"
                            value={startMonth}
                            onChange={(e) => setStartMonth(e.target.value)}
                            className="
                              w-full
                              h-[56px]

                              rounded-[18px]

                              bg-[#262624]

                              border border-[#343431]

                              px-5

                              text-[#F5F3EF]

                              outline-none
                            "
                          />
                        </div>

                        {/* END */}

                        <div
                          className="
                            rounded-[22px]

                            border border-[rgba(124,141,255,0.18)]

                            bg-[rgba(124,141,255,0.06)]

                            p-5
                          "
                        >
                          <div className="flex items-center gap-2 mb-3">
                            <CalendarRange
                              size={16}
                              className="text-[#AEB8FF]"
                            />

                            <p className="text-[#AEB8FF] text-[12px] font-medium">
                              END DATE
                            </p>
                          </div>

                          <input
                            type="date"
                            value={endMonth}
                            min={startMonth}
                            onChange={(e) => setEndMonth(e.target.value)}
                            className="
                              w-full
                              h-[56px]

                              rounded-[18px]

                              bg-[#262624]

                              border border-[#343431]

                              px-5

                              text-[#F5F3EF]

                              outline-none
                            "
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* BUTTON */}

                  <button
                    onClick={handleCreate}
                    disabled={loading}
                    className="
                      mt-2

                      h-[58px]

                      rounded-[20px]

                      bg-[rgba(124,141,255,0.16)]

                      border border-[rgba(124,141,255,0.24)]

                      text-[#AEB8FF]
                      text-[14px]
                      font-semibold

                      hover:bg-[rgba(124,141,255,0.22)]

                      transition-all
                    "
                  >
                    {loading
                      ? "Creating Strategic Project..."
                      : "Launch Strategic Project"}
                  </button>
                </div>
              )}

              {/* ===================================== */}
              {/* REQUESTS TAB */}
              {/* ===================================== */}

              {tab === "REQUESTS" && (
                <div className="flex flex-col gap-4">
                  {projects.map((project) => (
                    <div
                      key={project._id}
                      className="
                          rounded-[24px]

                          border border-[#343431]

                          bg-[#262624]

                          p-5
                        "
                    >
                      <div className="flex items-start justify-between gap-5">
                        {/* LEFT */}

                        <div>
                          <h3 className="text-[#F5F3EF] text-[16px] font-semibold">
                            {project.title}
                          </h3>

                          <div className="mt-2 flex items-center gap-2 flex-wrap">
                            <span className="text-[#8B847C] text-[12px]">
                              Requested by {project.requestedBy}
                            </span>

                            <span className="text-[#504E4A]">•</span>

                            <span className="text-[#8B847C] text-[12px]">
                              {project.createdAt}
                            </span>
                          </div>
                        </div>

                        {/* ACTIONS */}

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => approveProject(project.id)}
                            className="
    h-[40px]
    px-4

    rounded-[14px]

    bg-[rgba(82,196,138,0.14)]

    border border-[rgba(82,196,138,0.22)]

    text-[#7EDBA8]
    text-[12px]
    font-medium
  "
                          >
                            Approve
                          </button>

                          <button
                            onClick={() => rejectProject(project.id)}
                            className="
    h-[40px]
    px-4

    rounded-[14px]

    bg-[rgba(232,96,96,0.10)]

    border border-[rgba(232,96,96,0.18)]

    text-[#F28B82]
    text-[12px]
    font-medium
  "
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default CreateProjectPanel;
