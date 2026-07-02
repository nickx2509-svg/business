"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useState } from "react";

import EmployeeTeamDrawerTab from "./EmployeeTeamDrawerTab";

import EmployeeTeamOverview from "./tabs/EmployeeTeamOverview";

import EmployeeTeamActivity from "./tabs/EmployeeTeamActivity";
import EmployeeTeamFiles from "./tabs/EmployeeTeamFiles";
import EmployeeTeamTasks from "./tabs/EmployeeTeamTasks";
import EmployeeTeamMembers from "./tabs/EmployeeTeamMembers";
import EmployeeTeamProjects from "./tabs/EmployeeTeamProjects";

type Props = {
  open: boolean;
  onClose: () => void;
  team: any;
};

function EmployeeTeamDrawer({ open, onClose, team }: Props) {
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

  if (!team) return null;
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

              flex
              items-center
              justify-between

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
                  Team Workspace
                </p>

                <h2
                  className="
                  mt-2

                  text-[22px]

                  font-heading
                  font-semibold

                  text-[#F5F3EF]
                "
                >
                  {team.name}
                </h2>

                <p
                  className="
                  mt-1

                  text-[12px]

                  text-[#77726B]
                "
                >
                  Managed by {team.manager}
                </p>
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

                hover:bg-[#31312E]

                transition-all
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
              <EmployeeTeamDrawerTab tab={tab} setTab={setTab} />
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
              {" "}
              {tab === "Overview" && <EmployeeTeamOverview team={team} />}
              {tab === "Tasks" && <EmployeeTeamTasks team={team} />}
              {tab === "Members" && <EmployeeTeamMembers team={team} />}
              {tab === "Projects" && <EmployeeTeamProjects team={team} />}
              {tab === "Activity" && <EmployeeTeamActivity team={team} />}
              {tab === "Files" && <EmployeeTeamFiles team={team} />}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default EmployeeTeamDrawer;
