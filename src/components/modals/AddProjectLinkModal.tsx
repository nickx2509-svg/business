"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link2, X } from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
  onSave: (data: { title: string; url: string; linkType: string }) => void;
};

function AddProjectLinkModal({ open, onClose, onSave }: Props) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [linkType, setLinkType] = useState("OTHER");

  useEffect(() => {
    if (!open) {
      setTitle("");
      setUrl("");
      setLinkType("OTHER");
    }
  }, [open]);

  function handleSave() {
    if (!title.trim()) return;

    if (!url.trim()) return;

    onSave({
      title,
      url,
      linkType,
    });
  }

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
              duration: 0.2,
            }}
            className="
              fixed

              left-1/2
              top-1/2

              -translate-x-1/2
              -translate-y-1/2

              z-50

              w-[620px]

              rounded-[28px]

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

                    bg-[rgba(109,178,248,0.08)]

                    border border-[rgba(109,178,248,0.18)]

                    flex
                    items-center
                    justify-center
                  "
                >
                  <Link2 size={24} className="text-[#8ABEF5]" />
                </div>

                <div>
                  <h2 className="text-[22px] font-semibold text-[#F5F3EF]">
                    Add External Link
                  </h2>

                  <p className="mt-2 text-[13px] text-[#77726B]">
                    Connect GitHub, Figma, Notion, Production or any useful
                    project resource.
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

            <div className="p-7 space-y-5">
              <div>
                <label className="text-[13px] text-[#A29C94]">Link Title</label>

                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="GitHub Repository"
                  className="
                    mt-2

                    w-full
                    h-[48px]

                    px-4

                    rounded-[14px]

                    border border-[#343431]

                    bg-[#232320]

                    text-[#F5F3EF]

                    placeholder:text-[#6F6962]

                    outline-none

                    focus:border-[#6DB2F8]
                  "
                />
              </div>

              <div>
                <label className="text-[13px] text-[#A29C94]">URL</label>

                <input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="
                    mt-2

                    w-full
                    h-[48px]

                    px-4

                    rounded-[14px]

                    border border-[#343431]

                    bg-[#232320]

                    text-[#F5F3EF]

                    placeholder:text-[#6F6962]

                    outline-none

                    focus:border-[#6DB2F8]
                  "
                />
              </div>

              <div>
                <label className="text-[13px] text-[#A29C94]">Link Type</label>

                <select
                  value={linkType}
                  onChange={(e) => setLinkType(e.target.value)}
                  className="
                    mt-2

                    w-full
                    h-[48px]

                    px-4

                    rounded-[14px]

                    border border-[#343431]

                    bg-[#232320]

                    text-[#F5F3EF]

                    outline-none

                    focus:border-[#6DB2F8]
                  "
                >
                  <option value="GITHUB">GitHub</option>

                  <option value="FIGMA">Figma</option>

                  <option value="NOTION">Notion</option>

                  <option value="PRODUCTION">Production</option>

                  <option value="OTHER">Other</option>
                </select>
              </div>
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
                onClick={handleSave}
                className="
                  h-[46px]

                  px-7

                  rounded-[14px]

                  bg-[#6DB2F8]

                  text-[#111111]

                  font-medium

                  hover:opacity-90

                  transition-all
                "
              >
                Save Link
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default AddProjectLinkModal;
