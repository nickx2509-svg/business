"use client";

import { useState } from "react";
import { X, Link2, Plus } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useTaskLinks } from "../../hook/task/useTaskLinks";

type Props = {
  open: boolean;
  onClose: () => void;
  taskId: string;
  onCreated: () => void;
};

export default function AddLinkModal({
  open,
  onClose,
  taskId,
  onCreated,
}: Props) {
  const { createLink } = useTaskLinks();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [type, setType] = useState("GITHUB");
  async function handleSave() {
    try {
      setLoading(true);

      await createLink(taskId, {
        title,
        url,
        type,
      });

      setTitle("");
      setUrl("");
      setType("GITHUB");

      onCreated();
      onClose();
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="
          fixed
          inset-0
          z-[9999]
          bg-black/60
          backdrop-blur-sm

          flex
          items-center
          justify-center
        "
      >
        <motion.div
          initial={{
            opacity: 0,
            scale: 0.95,
            y: 20,
          }}
          animate={{
            opacity: 1,
            scale: 1,
            y: 0,
          }}
          exit={{
            opacity: 0,
            scale: 0.95,
            y: 20,
          }}
          onClick={(e) => e.stopPropagation()}
          className="
            w-full
            max-w-[560px]

            rounded-[28px]

            border border-[#343431]

            bg-[#232320]

            overflow-hidden
          "
        >
          {/* HEADER */}

          <div
            className="
              px-6
              py-5

              border-b
              border-[#343431]

              flex
              items-center
              justify-between
            "
          >
            <div>
              <p
                className="
                  text-[11px]
                  uppercase
                  tracking-[0.12em]

                  text-[#6DB2F8]
                "
              >
                Resource Link
              </p>

              <h2
                className="
                  text-[22px]
                  font-semibold
                  text-[#F5F3EF]
                  mt-2
                "
              >
                Add New Link
              </h2>
            </div>

            <button
              onClick={onClose}
              className="
                w-[38px]
                h-[38px]

                rounded-[12px]

                bg-[#2D2D2A]

                border border-[#383834]

                flex items-center justify-center
              "
            >
              <X size={16} className="text-[#A39D95]" />
            </button>
          </div>

          {/* BODY */}

          <div className="p-6 space-y-5">
            <div>
              <label className="text-[13px] text-[#B5AEA6]">Title</label>

              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Frontend Repository"
                className="
                  mt-2
                  w-full
                  h-[48px]

                  rounded-[14px]

                  bg-[#262624]

                  border border-[#343431]

                  px-4

                  text-[#F5F3EF]

                  outline-none
                "
              />
            </div>

            <div>
              <label className="text-[13px] text-[#B5AEA6]">URL</label>

              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://github.com/company/project"
                className="
                  mt-2
                  w-full
                  h-[48px]

                  rounded-[14px]

                  bg-[#262624]

                  border border-[#343431]

                  px-4

                  text-[#F5F3EF]

                  outline-none
                "
              />
            </div>

            <div>
              <label className="text-[13px] text-[#B5AEA6]">Type</label>

              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="
                  mt-2
                  w-full
                  h-[48px]

                  rounded-[14px]

                  bg-[#262624]

                  border border-[#343431]

                  px-4

                  text-[#F5F3EF]

                  outline-none
                "
              >
                <option value="GITHUB">Github</option>

                <option value="FIGMA">Figma</option>

                <option value="NOTION">Notion</option>

                <option value="PRODUCTION">Production</option>

                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>

          {/* FOOTER */}

          <div
            className="
              px-6
              py-5

              border-t
              border-[#343431]

              flex
              justify-end
              gap-3
            "
          >
            <button
              onClick={onClose}
              className="
                h-[44px]
                px-5

                rounded-[14px]

                bg-[#2D2D2A]

                border border-[#383834]

                text-[#B5AEA6]
              "
            >
              Cancel
            </button>

            <button
              disabled={!title || !url || loading}
              onClick={handleSave}
              className="
    h-[44px]
    px-5
    rounded-[14px]
    bg-[#6DB2F8]
    text-white
    flex items-center gap-2
    disabled:opacity-50
  "
            >
              <Plus size={15} />
              {loading ? "Saving..." : "Save Link"}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
