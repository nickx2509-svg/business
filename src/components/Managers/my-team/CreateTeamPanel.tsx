"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X, Users } from "lucide-react";
import { useState } from "react";
import { useTeams } from "../../../hook/useTeam";

// import { useTeams } from "@/hooks/useTeams";

type Props = {
  open: boolean;
  onClose: () => void;
};

function CreateTeamPanel({ open, onClose }: Props) {
  const { createTeam } = useTeams();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  // const { createTeam } = useTeams();

  async function handleSubmit() {
    try {
      await createTeam({
        name,
        description,
      });

      setName("");
      setDescription("");

      onClose();
    } catch (err) {
      console.log(err);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Overlay */}

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="
              fixed
              inset-0
              z-40
              bg-black/20
              backdrop-blur-[2px]
            "
          />

          {/* Panel */}

          <motion.div
            initial={{
              x: 420,
              opacity: 0,
            }}
            animate={{
              x: 0,
              opacity: 1,
            }}
            exit={{
              x: 420,
              opacity: 0,
            }}
            transition={{
              duration: 0.22,
              ease: "easeOut",
            }}
            className="
              fixed
              right-5
              top-20

              z-50

              w-[440px]

              rounded-[24px]

              border border-[#343431]

              bg-[#1F1F1D]

              shadow-[0px_30px_80px_rgba(0,0,0,0.45)]

              overflow-hidden
            "
          >
            {/* Header */}

            <div
              className="
                px-6
                py-5

                border-b border-[#2D2D2A]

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
                    tracking-[0.08em]
                    text-[#6F6A63]
                  "
                >
                  Team Creation
                </p>

                <h2
                  className="
                    mt-2
                    text-[20px]
                    font-semibold
                    text-[#F5F3EF]
                  "
                >
                  Create New Team
                </h2>
              </div>

              <button
                onClick={onClose}
                className="
                  w-[40px]
                  h-[40px]

                  rounded-[12px]

                  bg-[#2A2A27]

                  border border-[#343431]

                  flex
                  items-center
                  justify-center
                "
              >
                <X size={18} className="text-[#AAA49C]" />
              </button>
            </div>

            {/* Body */}

            <div className="p-6">
              <div
                className="
                  w-12
                  h-12

                  rounded-[16px]

                  bg-[rgba(109,178,248,0.12)]

                  flex
                  items-center
                  justify-center

                  mb-5
                "
              >
                <Users size={22} className="text-[#8ABEF5]" />
              </div>

              <div className="space-y-5">
                <div>
                  <label
                    className="
                      block
                      mb-2

                      text-[12px]
                      font-medium

                      text-[#A9A39B]
                    "
                  >
                    Team Name
                  </label>

                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Frontend Team"
                    className="
                      w-full
                      h-[46px]

                      px-4

                      rounded-[14px]

                      border border-[#343431]

                      bg-[#252522]

                      text-[#F5F3EF]

                      outline-none

                      focus:border-[#6DB2F8]
                    "
                  />
                </div>

                <div>
                  <label
                    className="
                      block
                      mb-2

                      text-[12px]
                      font-medium

                      text-[#A9A39B]
                    "
                  >
                    Description
                  </label>

                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the purpose of this team..."
                    className="
                      w-full

                      px-4
                      py-3

                      rounded-[14px]

                      border border-[#343431]

                      bg-[#252522]

                      text-[#F5F3EF]

                      resize-none

                      outline-none

                      focus:border-[#6DB2F8]
                    "
                  />
                </div>
              </div>

              <div
                className="
                  mt-7

                  flex
                  items-center
                  justify-end
                  gap-3
                "
              >
                <button
                  onClick={onClose}
                  className="
                    h-[42px]
                    px-5

                    rounded-[14px]

                    border border-[#343431]

                    text-[#AAA49C]
                  "
                >
                  Cancel
                </button>

                <button
                  onClick={handleSubmit}
                  className="
                    h-[42px]
                    px-5

                    rounded-[14px]

                    bg-[rgba(109,178,248,0.12)]

                    border border-[rgba(109,178,248,0.25)]

                    text-[#8ABEF5]

                    font-medium
                  "
                >
                  Create Team
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default CreateTeamPanel;
