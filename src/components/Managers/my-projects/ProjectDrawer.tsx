"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useState } from "react";

import ProjectDrawerTabs from "./ProjectDrawerTabs";
import ProjectOverview from "./tabs/ProjectOverview";
import ProjectTasks from "./tabs/ProjectTasks";
import ProjectTeams from "./tabs/ProjectTeams";
import ProjectTimeline from "./tabs/ProjectTimeline";
import ProjectActivity from "./tabs/ProjectActivity";
import ProjectSettings from "./tabs/ProjectSettings";
import ProjectFiles from "./tabs/ProjectFiles";

type Props = {
  open: boolean;
  onClose: () => void;
  project: any;
};

function ProjectDrawer({ open, onClose, project }: Props) {
  const [drawerWidth, setDrawerWidth] = useState(780);

  const [tab, setTab] = useState("Overview");

  function handleClose() {
    setDrawerWidth(780);
    onClose();
  }

  function startResize(e: React.MouseEvent) {
    e.preventDefault();

    function handleMouseMove(event: MouseEvent) {
      const newWidth = window.innerWidth - event.clientX;

      if (newWidth >= 650 && newWidth <= 1300) {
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
          {/* Overlay */}

          <motion.div
            onClick={handleClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="
              fixed
              inset-0
              z-40
              bg-transparent
            "
          />

          {/* Drawer */}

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
            {/* Resize Handle */}

            <div
              onMouseDown={startResize}
              className="
                absolute
                left-0
                top-0

                h-full
                w-[3px]

                cursor-col-resize

                hover:bg-[#6DB2F8]

                transition-all
              "
            />

            {/* Header */}

            <div
              className="
                h-[88px]

                px-7

                border-b border-[#2E2E2B]

                flex items-center justify-between

                flex-shrink-0
              "
            >
              <div>
                <p
                  className="
                    text-[11px]
                    uppercase
                    tracking-[0.08em]
                    text-[#6F6A63]
                  "
                >
                  Project Workspace
                </p>

                <h2
                  className="
                    mt-2

                    text-[22px]

                    font-semibold

                    text-[#F5F3EF]
                  "
                >
                  {project.title}
                </h2>
              </div>

              <button
                onClick={handleClose}
                className="
                  w-[42px]
                  h-[42px]

                  rounded-[14px]

                  bg-[#2A2A27]

                  border border-[#343431]

                  flex items-center justify-center
                "
              >
                <X size={18} className="text-[#B7B1AA]" />
              </button>
            </div>

            {/* Tabs */}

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
              <ProjectDrawerTabs tab={tab} setTab={setTab} />
            </div>

            {/* Content */}

            <div
              className="
                flex-1

                overflow-y-auto

                bg-[#232320]

                p-6
              "
            >
              {tab === "Overview" && <ProjectOverview project={project} />}

              {tab === "Tasks" && <ProjectTasks project={project} />}

              {tab === "Teams" && <ProjectTeams project={project} />}

              {tab === "Timeline" && <ProjectTimeline projectId={project.id} />}

              {tab === "Activity" && <ProjectActivity projectId={project.id} />}

              {tab === "Settings" && <ProjectSettings project={project} />}

              {tab === "Files" && <ProjectFiles projectId={project.id} />}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default ProjectDrawer;
