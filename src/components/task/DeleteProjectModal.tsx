"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Trash2, X } from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
  onDelete: () => void;
  loading?: boolean;
};

function DeleteProjectModal({
  open,
  onClose,
  onDelete,
  loading = false,
}: Props) {
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Overlay */}

          <motion.div
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="
              fixed
              inset-0
              bg-black/50
              backdrop-blur-[4px]
              z-40
            "
          />

          {/* Modal */}

          <motion.div
            initial={{
              opacity: 0,
              scale: 0.96,
              y: 30,
            }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              scale: 0.96,
              y: 30,
            }}
            transition={{
              duration: 0.22,
            }}
            className="
              fixed

              left-1/2
              top-1/2

              -translate-x-1/2
              -translate-y-1/2

              z-50

              w-[560px]

              rounded-[30px]

              border border-[#343431]

              bg-[#1F1F1D]

              overflow-hidden
            "
          >
            {/* Header */}

            <div
              className="
                p-7

                border-b border-[#343431]

                flex items-center justify-between
              "
            >
              <div className="flex items-center gap-4">
                <div
                  className="
                    w-14
                    h-14

                    rounded-[18px]

                    bg-[rgba(232,96,96,0.08)]

                    border border-[rgba(232,96,96,0.18)]

                    flex
                    items-center
                    justify-center
                  "
                >
                  <AlertTriangle size={24} className="text-[#E87B7B]" />
                </div>

                <div>
                  <h2 className="text-[22px] font-semibold text-[#F5F3EF]">
                    Delete Project
                  </h2>

                  <p className="mt-2 text-[13px] text-[#77726B]">
                    This action cannot be undone.
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="
                  w-[38px]
                  h-[38px]

                  rounded-full

                  bg-[#2A2A27]

                  border border-[#343431]

                  flex
                  items-center
                  justify-center

                  hover:bg-[#32322F]

                  transition-all
                "
              >
                <X size={16} className="text-[#AAA59D]" />
              </button>
            </div>

            {/* Body */}

            <div className="p-7">
              <div
                className="
                  rounded-[18px]

                  border border-[rgba(232,96,96,0.15)]

                  bg-[rgba(232,96,96,0.04)]

                  p-5
                "
              >
                <p className="text-[15px] text-[#D5D0C8] leading-7">
                  Deleting this project will permanently remove:
                </p>

                <div className="mt-5 space-y-3 text-[14px]">
                  <div className="text-[#B8B2AA]">• Project Information</div>

                  <div className="text-[#B8B2AA]">• Connected Teams</div>

                  <div className="text-[#B8B2AA]">• Direct Members</div>

                  <div className="text-[#B8B2AA]">• Tasks</div>

                  <div className="text-[#B8B2AA]">• Files</div>

                  <div className="text-[#B8B2AA]">• Activities & History</div>

                  <div className="text-[#B8B2AA]">• Comments & Proofs</div>
                </div>
              </div>

              <p className="mt-6 text-[13px] text-[#7D7871] leading-6">
                Once deleted, all project data will be permanently removed from
                your workspace and cannot be recovered.
              </p>
            </div>

            {/* Footer */}

            <div
              className="
                p-6

                border-t border-[#343431]

                flex justify-end gap-3
              "
            >
              <button
                onClick={onClose}
                className="
                  h-[46px]

                  px-6

                  rounded-[14px]

                  border border-[#343431]

                  bg-[#262623]

                  text-[#B7B1AA]

                  hover:bg-[#30302D]

                  transition-all
                "
              >
                Cancel
              </button>

              <button
                disabled={loading}
                onClick={onDelete}
                className="
                  h-[46px]

                  px-7

                  rounded-[14px]

                  border border-[#6A3232]

                  bg-[#E86060]

                  text-white

                  font-medium

                  flex items-center gap-2

                  hover:bg-[#D44C4C]

                  disabled:opacity-60

                  transition-all
                "
              >
                <Trash2 size={16} />

                {loading ? "Deleting..." : "Delete Permanently"}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default DeleteProjectModal;
