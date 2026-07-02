"use client";

import { AnimatePresence, motion } from "framer-motion";

import { X } from "lucide-react";

import { useEffect, useState } from "react";

import EmployeeDrawerTabs from "./EmployeeDrawerTabs";

import EmployeeActivityTab from "./tabs/EmployeeActivityTab";

import EmployeeOverviewTab from "./tabs/EmployeeOverviewTab";

import EmployeeProofTab from "./tabs/EmployeeProofTab";

import EmployeeFilesTab from "./tabs/EmployeeFilesTab";
import { useEmployeeTaskActivity } from "../../../hook/employee/workboard/useEmployeeTaskActivity";
import { useEmployeeTaskDetails } from "../../../hook/employee/workboard/useEmployeeTaskDetails";

type Props = {
  open: boolean;

  onClose: () => void;

  taskId?: any;
  role: string;
};

function TaskDrawerEmployee({ open, onClose, taskId, role }: Props) {
  const { task, loading: load } = useEmployeeTaskDetails(taskId);
  const [drawerWidth, setDrawerWidth] = useState(620);

  const [tab, setTab] = useState("Overview");

  // REAL ACTIVITY API

  const {
    activity,

    stats,

    today,

    loading,
  } = useEmployeeTaskActivity(task?._id);

  // URL

  useEffect(() => {
    if (open && task?._id) {
      window.history.pushState({}, "", `/employee/work/${task._id}`);
    }
  }, [open, task]);

  // CLOSE

  function handleClose() {
    setDrawerWidth(620);

    window.history.pushState({}, "", "/employee/work");

    onClose();
  }

  // RESIZE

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

  if (!task) return null;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* OVERLAY */}

          <motion.div
            onClick={handleClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 0.15,
            }}
            className="
              fixed inset-0
              bg-transparent
              z-40
            "
          />

          {/* DRAWER */}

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
              top-0 right-0
              h-screen
              z-50

              bg-[#1F1F1D]

              border-l border-[#343431]

              flex flex-col
            "
          >
            {/* RESIZE */}

            <div
              onMouseDown={startResize}
              className="
                absolute
                left-0 top-0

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

                border-b border-[#2E2E2B]

                flex items-center justify-between

                flex-shrink-0
              "
            >
              <div className="min-w-0">
                <p
                  className="
                    text-[11px]
                    uppercase
                    tracking-[0.08em]
                    text-[#6F6A63]
                    font-semibold
                  "
                >
                  Employee Workflow
                </p>

                <h2
                  className="
                    mt-2

                    text-[22px]
                    font-semibold
                    text-[#F5F3EF]

                    truncate
                  "
                >
                  {task.title}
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

                  hover:bg-[#343431]

                  transition-all
                "
              >
                <X size={18} className="text-[#B7B1AA]" />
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
              <EmployeeDrawerTabs tab={tab} setTab={setTab} />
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
              {/* OVERVIEW */}

              {tab === "Overview" && (
                <EmployeeOverviewTab task={task} role={role} setTab={setTab} />
              )}

              {/* PROOF */}

              {tab === "Proof" && <EmployeeProofTab task={task} />}

              {/* ACTIVITY */}

              {tab === "Activity" && (
                <EmployeeActivityTab
                  activity={activity}
                  stats={stats}
                  today={today}
                  loading={loading}
                />
              )}

              {/* FILES */}

              {tab === "Files" && (
                <EmployeeFilesTab task={task} taskId={task._id} />
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default TaskDrawerEmployee;
