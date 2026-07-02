"use client";

import { X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

import AdminTaskOverview from "./AdminTaskOverview";
import AdminDrawerTabs from "./AdminDrawerTabs";
import TaskActivityTab from "./TaskActivityTab";
import TaskFilesTab from "./TaskFilesTab";
import AdminProofTab from "./AdminProofTab";

type Props = {
  open: boolean;
  onClose: () => void;
  task?: any;
  refetch: () => void;
};

function TaskDrawer({ open, onClose, task, refetch }: Props) {
  const [drawerWidth, setDrawerWidth] = useState(620);
  const [tab, setTab] = useState("Overview");
  // ─────────────────────────────────────────
  // URL CHANGE
  // ─────────────────────────────────────────

  useEffect(() => {
    if (open && task?._id) {
      window.history.pushState({}, "", `/dashboard/work-board/${task._id}`);
    }
  }, [open, task]);
  function handleClose() {
    setDrawerWidth(620);
    window.history.pushState({}, "", "/dashboard/work-board");

    onClose();
  }

  // ─────────────────────────────────────────
  // RESIZE
  // ─────────────────────────────────────────

  function startResize(e: React.MouseEvent<HTMLDivElement>) {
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
            transition={{ duration: 0.12 }}
            className="
              fixed inset-0
              bg-black/5
              z-40
            "
          />

          {/* DRAWER */}

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{
              duration: 0.18,
              ease: "easeOut",
            }}
            style={{ width: `${drawerWidth}px` }}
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
            {/* RESIZE HANDLE */}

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
            >
              <div
                className="
                  h-full
                  w-[1px]
                  bg-transparent
                  group-hover:bg-[#547bba]
                  transition-all duration-200
                "
              />
            </div>

            {/* HEADER */}

            <div
              className="
                h-[70px]
                px-5
                border-b border-[#383834]
                flex items-center justify-between
                flex-shrink-0
              "
            >
              <div>
                <h2 className="text-[15px] font-semibold text-[#F5F3EF]">
                  Task Details
                </h2>

                <p className="text-[11px] text-[#8A847D] mt-1">{task?._id}</p>
              </div>

              <button
                onClick={handleClose}
                className="
                  w-[32px]
                  h-[32px]
                  rounded-[10px]
                  flex items-center justify-center
                  hover:bg-[#343431]
                  transition-all
                "
              >
                <X size={16} className="text-[#8A847D]" />
              </button>
            </div>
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
              <AdminDrawerTabs tab={tab} setTab={setTab} />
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
                <AdminTaskOverview task={task} refetch={refetch} />
              )}

              {tab === "Activity" && <TaskActivityTab />}

              {tab === "Files" && (
                <TaskFilesTab taskId={task._id} task={task} />
              )}

              {tab === "Proof-Review" && <AdminProofTab task={task} />}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default TaskDrawer;
