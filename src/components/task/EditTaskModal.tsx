"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useTaskEdit } from "../../hook/task/useTaskEdit";
import { useEffect, useState } from "react";
import { useCurrentUser } from "../../hook/useCurrentUser";
type Props = {
  open: boolean;
  onClose: () => void;
  task: any;
};

export default function EditTaskModal({ open, onClose, task }: Props) {
  const { editTask, loading } = useTaskEdit();

  const { user } = useCurrentUser();
  const role = user?.role;

  const [title, setTitle] = useState(task.title || "");
  const [description, setDescription] = useState(task.description || "");
  useEffect(() => {
    if (!task) return;

    setTitle(task.title || "");
    setDescription(task.description || "");
  }, [task, open]);

  async function handleSave(e: React.MouseEvent) {
    e.stopPropagation();

    try {
      await editTask(task._id, {
        title,
        description,
      });

      onClose();

      window.location.reload();
    } catch (error) {
      console.log(error);
    }
  }
  console.log({
    title,
    description,
  });
  if (!open) return null;

  return (
    <AnimatePresence>
      <>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="
fixed inset-0
bg-black/50
backdrop-blur-sm
z-[999]
"
        />
        ```
        <motion.div
          initial={{
            opacity: 0,
            scale: 0.96,
          }}
          animate={{
            opacity: 1,
            scale: 1,
          }}
          exit={{
            opacity: 0,
            scale: 0.96,
          }}
          transition={{
            duration: 0.16,
          }}
          className="
      fixed

      left-1/2
      top-1/2

      -translate-x-1/2
      -translate-y-1/2

      w-[560px]
      max-w-[92vw]

      rounded-[24px]

      border border-[#343431]

      bg-[#232320]

      shadow-[0px_40px_80px_rgba(0,0,0,0.55)]

      z-[1000]

      p-6
    "
        >
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-[18px] font-semibold text-[#F5F3EF]">
                Edit Task
              </h2>

              <p className="mt-1 text-[13px] text-[#8A847D]">
                Update task title and description.
              </p>
            </div>

            <button
              onClick={onClose}
              className="
          text-[#8A847D]
          hover:text-white
          transition-colors
        "
            >
              ✕
            </button>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <label className="text-[12px] text-[#8A847D]">Title</label>

              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="
            mt-2
            w-full
            h-[54px]

            rounded-[16px]

            bg-[#292926]

            border border-[#343431]

            px-5

            text-[15px]
            font-medium

            text-[#F5F3EF]

            outline-none

            focus:border-[#474742]
          "
              />
            </div>

            <div>
              <label className="text-[12px] text-[#8A847D]">Description</label>

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="
            mt-2
            w-full
            h-[180px]

            rounded-[16px]

            bg-[#292926]

            border border-[#343431]

            px-5
            py-4

            text-[14px]
            leading-relaxed

            text-[#D6D0C8]

            outline-none

            resize-none

            focus:border-[#474742]
          "
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={onClose}
                className="
            h-[46px]
            px-6

            rounded-[14px]

            bg-[#2C2C29]

            border border-[#343431]

            text-[#B5AEA6]
          "
              >
                Cancel
              </button>

              <button
                onClick={handleSave}
                disabled={loading}
                className="
            h-[46px]
            px-6

            rounded-[14px]

            bg-[#556F8E]
            hover:bg-[#607A99]

            text-white

            font-medium

            transition-all

            disabled:opacity-50
          "
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </motion.div>
      </>
    </AnimatePresence>
  );
}
