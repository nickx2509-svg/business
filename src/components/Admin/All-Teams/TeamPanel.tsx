"use client";

import { AnimatePresence, motion } from "framer-motion";

import { X } from "lucide-react";

import { useState } from "react";
import TeamTabs from "./TeamTabs";
import TeamOverviewTab from "./tabs/TeamOverviewTab";
import TeamTasksTab from "./tabs/TeamTasksTab";
import TeamActivityTab from "./tabs/TeamActivityTab";
import TeamMemberTab from "./tabs/TeamMemberTab";
import TeamAnalyticalTab from "./tabs/TeamAnalyticalTab";
import CreateTaskModal from "../../modals/CreateTaskModals";

type Props = {
  open: boolean;
  onClose: () => void;
  team: any;
};

function TeamPanel({ open, onClose, team }: Props) {
  const [tab, setTab] = useState("Overview");
  const [openTaskModal, setOpenTaskModal] = useState(false);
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

  if (!team) return null;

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

                bg-[rgba(184,123,106,0.12)]

                border border-[rgba(184,123,106,0.16)]

                flex items-center justify-center

                text-[#D9A392]
                text-[18px]
                font-semibold
              "
                >
                  {team.name[0]}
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
                    {team.name}
                  </h2>

                  <p className="text-[13px] text-[#7D7871] mt-2">
                    {team.description}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpenTaskModal(true)}
                className="
    h-[42px]
    px-4

    rounded-[14px]

    bg-[#B87B6A]

    text-[#1F1F1D]
    text-[13px]
    font-semibold

    hover:bg-[#C98A77]

    transition-all
  "
              >
                Create Task
              </button>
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
              <TeamTabs tab={tab} setTab={setTab} />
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
              {tab === "Overview" && <TeamOverviewTab team={team} />}

              {tab === "Members" && <TeamMemberTab team={team} />}

              {tab === "Tasks" && <TeamTasksTab team={team} />}

              {tab === "Activity" && <TeamActivityTab team={team} />}

              {tab === "Analytical" && <TeamAnalyticalTab />}
            </div>
          </motion.div>
        </>
      )}
      <CreateTaskModal
        open={openTaskModal}
        onClose={() => setOpenTaskModal(false)}
        teamId={team?._id}
      />
    </AnimatePresence>
  );
}

export default TeamPanel;
