"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X, Network } from "lucide-react";
import { useTeamUsers } from "../../../../hook/projects/users-lists/useTeamUsers";
import { useConnectProjectTeam } from "../../../../hook/projects/settings/useConnectProjectTeam";

type Props = {
  open: boolean;
  onClose: () => void;
  projectId: any;
  refetch: any;
};

function ConnectTeamPanel({ open, onClose, projectId, refetch }: Props) {
  const { teams, loading } = useTeamUsers();
  const { connectTeam } = useConnectProjectTeam();
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="
              fixed inset-0
              bg-black/30
              backdrop-blur-[2px]
              z-40
            "
          />

          <motion.div
            initial={{
              opacity: 0,
              x: 40,
            }}
            animate={{
              opacity: 1,
              x: 0,
            }}
            exit={{
              opacity: 0,
              x: 40,
            }}
            transition={{
              duration: 0.22,
            }}
            className="
              fixed
              top-[110px]
              right-[40px]

              z-50

              w-[520px]

              rounded-[30px]

              border border-[#343431]

              bg-[#1F1F1D]

              overflow-hidden
            "
          >
            <div
              className="
                p-6

                border-b border-[#343431]

                flex items-center justify-between
              "
            >
              <div>
                <h2 className="text-[22px] font-semibold text-[#F5F3EF]">
                  Connect Team
                </h2>

                <p className="text-[#7D7871] text-[13px] mt-2">
                  Link existing teams to this project
                </p>
              </div>

              <button
                onClick={onClose}
                className="
                  w-[36px]
                  h-[36px]

                  rounded-full

                  bg-[#2A2A27]

                  border border-[#343431]

                  flex items-center justify-center
                "
              >
                <X size={15} className="text-[#A19B94]" />
              </button>
            </div>

            <div className="mt-8 flex flex-col gap-3">
              {teams.map((team: any) => (
                <button
                  onClick={async () => {
                    const success: any = await connectTeam(
                      projectId,

                      team._id,
                    );

                    if (success) {
                      refetch();

                      onClose();
                    }
                  }}
                  key={team._id}
                  className="
        p-4

        rounded-[18px]

        border border-[#343431]

        bg-[#252522]

        text-left

        hover:bg-[#2B2B28]

        transition-all
      "
                >
                  <h3 className="text-[#F5F3EF]">{team.name}</h3>

                  <p className="text-[#7D7871] text-[12px] mt-2">
                    Manager: {team.manager}
                  </p>

                  <p className="text-[#7D7871] text-[12px] mt-1">
                    {team.memberCount} members
                  </p>
                </button>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default ConnectTeamPanel;
