"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useState } from "react";

import PeopleTabs from "./PeopleTabs";
import PeopleOverviewTab from "./tabs/PeopleOverviewTab";
import AnalyticsTab from "./tabs/AnalyticsTab";
import TasksTab from "./tabs/TasksTab";
import ActivityTab from "./tabs/ActivityTab";
import { useWorkforceOverview } from "../../../hook/useWorkforceOverview";
import { useWorkforceAnalytics } from "../../../hook/useWorkforceAnalytics";
import { useWorkforceTasks } from "../../../hook/useWorkforceTasks";
import { useWorkforceActivity } from "../../../hook/useWorkforceActivity";

type Props = {
  open: boolean;
  onClose: () => void;
  person: any;
};

function PeoplePanel({ open, onClose, person }: Props) {
  const overview = useWorkforceOverview(person?._id);
  const analytics = useWorkforceAnalytics(person?._id);
  const tasks = useWorkforceTasks(person?._id);
  const activity = useWorkforceActivity(person?._id);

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
  return (
    <AnimatePresence>
      {open && person && (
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
                {/* AVATAR */}

                <div
                  className="
                    w-[56px]
                    h-[56px]

                    rounded-full

                    bg-[#2B2B28]

                    border border-[#3A3A36]

                    flex items-center justify-center

                    text-[#F5F3EF]
                    text-[18px]
                    font-semibold

                    flex-shrink-0
                  "
                >
                  {person.name[0]}
                </div>

                {/* INFO */}

                <div>
                  <h2
                    className="
                      text-[22px]
                      font-semibold
                      text-[#F5F3EF]

                      tracking-[-0.03em]
                    "
                  >
                    {person.name}
                  </h2>

                  <p className="text-[13px] text-[#8A847D] mt-1">
                    {person.email}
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

                  hover:bg-[#343431]

                  transition-all duration-200
                "
              >
                <X size={16} className="text-[#B7B1AA]" />
              </button>
            </div>

            {/* TABS */}

            <div
              className="
                h-[64px]

                px-6

                border-b border-[#2D2D2A]

                bg-[#232320]

                flex items-center

                flex-shrink-0
              "
            >
              <PeopleTabs tab={tab} setTab={setTab} />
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
                <PeopleOverviewTab
                  user={overview.data?.user}
                  stats={overview.data?.stats}
                  currentTask={overview.data?.currentTask}
                />
              )}
              {/* ANALYTICS */}
              {tab === "Analytics" && (
                <AnalyticsTab analytics={analytics.data} />
              )}
              {/* TASKS */}
              {tab === "Tasks" && (
                <TasksTab tasks={tasks.tasks} stats={overview.data?.stats} />
              )}{" "}
              {/* ACTIVITY */}
              {tab === "Activity" && (
                <ActivityTab activity={activity.activity} />
              )}{" "}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default PeoplePanel;
