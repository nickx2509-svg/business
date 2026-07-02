// PeopleDrawer.tsx
"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useState } from "react";

// Create these components later
import PeopleDrawerTabs from "./PeopleDrawerTabs";
import PeopleOverview from "./tabs/PeopleOverview";
import PeopleTasks from "./tabs/PeopleTasks";
import PeopleTimeline from "./tabs/PeopleTimeline";
import PeopleActivity from "./tabs/PeopleActivity";
import PeopleAnalytics from "./tabs/PeopleAnalytics";
import PeopleFiles from "./tabs/PeopleFiles";
import PeopleNotes from "./tabs/PeopleNotes";
import PeopleSettings from "./tabs/PeopleSettings";
import PeoplePerformace from "./tabs/PeoplePerformace";

type Props = {
  open: boolean;
  onClose: () => void;
  person: any;
};

export default function PeopleDrawer({ open, onClose, person }: Props) {
  const [drawerWidth, setDrawerWidth] = useState(820);
  const [tab, setTab] = useState("Overview");

  function handleClose() {
    setDrawerWidth(820);
    onClose();
  }

  function startResize(e: React.MouseEvent) {
    e.preventDefault();

    function move(ev: MouseEvent) {
      const w = window.innerWidth - ev.clientX;
      if (w >= 700 && w <= 1400) setDrawerWidth(w);
    }

    function stop() {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", stop);
    }

    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", stop);
  }

  if (!person) return null;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            onClick={handleClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-transparent"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            style={{ width: drawerWidth }}
            className="fixed top-0 right-0 h-screen z-50 bg-[#1F1F1D] border-l border-[#343431] flex flex-col"
          >
            <div
              onMouseDown={startResize}
              className="absolute left-0 top-0 h-full w-[3px] cursor-col-resize hover:bg-[#6DB2F8]"
            />

            <div className="h-[88px] px-7 border-b border-[#2E2E2B] flex items-center justify-between shrink-0">
              <div>
                <p className="text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
                  Employee Workspace
                </p>

                <h2 className="mt-2 text-[22px] font-semibold text-[#F5F3EF]">
                  {person.name}
                </h2>

                <p className="mt-1 text-[13px] text-[#7C7770]">
                  {person.designation}
                </p>
              </div>

              <button
                onClick={handleClose}
                className="w-[42px] h-[42px] rounded-[14px] bg-[#2A2A27] border border-[#343431] flex items-center justify-center"
              >
                <X size={18} className="text-[#B7B1AA]" />
              </button>
            </div>

            <div className="h-[72px] px-5 border-b border-[#2D2D2A] bg-[#232320] flex items-center shrink-0">
              <PeopleDrawerTabs tab={tab} setTab={setTab} />
            </div>

            <div className="flex-1 overflow-y-auto bg-[#232320] p-6">
              {tab === "Overview" && <PeopleOverview person={person} />}
              {tab === "Tasks" && <PeopleTasks person={person} />}
              {tab === "Timeline" && <PeopleTimeline person={person} />}
              {tab === "Activity" && <PeopleActivity person={person} />}
              {tab === "Analytics" && <PeopleAnalytics person={person} />}
              {tab === "Files" && <PeopleFiles person={person} />}
              {tab === "Notes" && <PeopleNotes person={person} />}
              {tab === "Settings" && <PeopleSettings person={person} />}
              {tab === "Performance" && <PeoplePerformace person={person} />}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
