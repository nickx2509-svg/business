"use client";

import { AnimatePresence, motion } from "framer-motion";

import { X } from "lucide-react";

import { useState } from "react";

import ProjectTabs from "./ProjectTabs";

import ProjectOverviewTab from "./tabs/ProjectOverviewTab";
import ProjectTasksTab from "./tabs/ProjectTasksTab";
import ProjectTeamsTab from "./tabs/ProjectTeamsTab";
import ProjectActivityTab from "./tabs/ProjectActivityTab";
import ProjectAnalyticsTab from "./tabs/ProjectAnalyticsTab";
import ProjectSettingsTab from "./tabs/ProjectSettingsTab";

type Props = {
  open: boolean;

  onClose: () => void;

  project: any;
};

function ProjectPanel({ open, onClose, project }: Props) {
  const [tab, setTab] = useState("Overview");
  const [drawerWidth, setDrawerWidth] = useState(620);
  function startResize(e: React.MouseEvent) {
    e.preventDefault();

    function handleMouseMove(event: MouseEvent) {
      const newWidth = window.innerWidth - event.clientX;

      if (newWidth >= 420 && newWidth <= 1200) {
        setDrawerWidth(newWidth);
      }
    }

    function stopResize() {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", stopResize);
    }

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", stopResize);
  }
  if (!project) return null;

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
            transition={{ duration: 0.18 }}
            className="
    fixed inset-0
    bg-transparent
    z-40
  "
          />

          {/* PANEL */}

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{
              duration: 0.22,
              ease: "easeOut",
            }}
            style={{
              width: `${drawerWidth}px`,
            }}
            className="
    fixed
    top-0
    right-0

    h-screen

    z-50

    bg-[#1F1F1D]

    border-l border-[#343431]

    flex flex-col
  "
          >
            <div
              onMouseDown={startResize}
              className="
    absolute
    left-0
    top-0

    w-[2px]
    h-full

    cursor-col-resize

    hover:bg-[#6DB2F8]

    transition-all
  "
            />
            {/* HEADER */}

            <div
              className="
    h-[88px]

    px-7

    border-b border-[#2D2D2A]

    bg-[#1F1F1D]

    flex items-center justify-between

    flex-shrink-0
  "
            >
              {/* LEFT */}

              <div className="flex items-center gap-4">
                {/* ICON */}

                <div
                  className="
                    w-[58px]
                    h-[58px]

                    rounded-[18px]

                    bg-[rgba(124,141,255,0.12)]

                    border border-[rgba(124,141,255,0.24)]

                    flex items-center justify-center

                    text-[#AEB8FF]
                    text-[18px]
                    font-semibold
                  "
                >
                  {project.title?.[0]}
                </div>

                {/* INFO */}

                <div>
                  <h2
                    className="
                      text-[24px]
                      font-semibold
                      text-[#F5F3EF]
                    "
                  >
                    {project.title}
                  </h2>

                  <p className="text-[13px] text-[#7D7871] mt-2">
                    {project.description}
                  </p>
                </div>
              </div>

              {/* CLOSE */}

              <button
                onClick={onClose}
                className="
                  w-[40px]
                  h-[40px]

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

            <div
              className="
    h-[72px]

    px-5

    border-b border-[#2D2D2A]

    bg-[#232320]

    flex items-center

    flex-shrink-0
  "
            >
              <ProjectTabs tab={tab} setTab={setTab} />
            </div>

            {/* CONTENT */}

            <div
              className="
    flex-1

    overflow-y-auto

    bg-[#232320]

    p-6
  "
            >
              {tab === "Overview" && (
                <ProjectOverviewTab projectId={project._id} />
              )}

              {tab === "Tasks" && <ProjectTasksTab projectId={project._id} />}

              {tab === "Teams" && <ProjectTeamsTab projectId={project._id} />}

              {tab === "Activity" && (
                <ProjectActivityTab projectId={project._id} />
              )}

              {tab === "Analytics" && <ProjectAnalyticsTab project={project} />}

              {tab === "Settings" && (
                <ProjectSettingsTab projectId={project._id} />
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default ProjectPanel;
