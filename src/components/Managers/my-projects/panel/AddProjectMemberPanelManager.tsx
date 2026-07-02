"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X, UserPlus, Users } from "lucide-react";
import { useCompanyUsers } from "../../../../hook/projects/users-lists/useCompanyUsers";
import { useAddProjectMember } from "../../../../hook/projects/settings/useAddProjectMember";
import { useManagerProjectConnectMember } from "../../../../hook/manager/projects/useProjectConnectMember";
import { useManagerProjectConnectTeam } from "../../../../hook/manager/projects/useManagerProjectConnectTeam";
import { useManagerMemberList } from "../../../../hook/manager/projects/useProjectMemberList";

type Props = {
  open: boolean;
  onClose: () => void;
  projectId: any;
};

function AddProjectMemberPanelManager({ open, onClose, projectId }: Props) {
  const { members, loading: loadingTeams } = useManagerMemberList(projectId);
  const { connectMember } = useManagerProjectConnectMember();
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
              {loadingTeams && (
                <div className="text-center py-10 text-[#77726B]">
                  Loading teams...
                </div>
              )}

              {!loadingTeams && members.length === 0 && (
                <div className="text-center py-10">
                  <Users size={28} className="mx-auto text-[#55514D]" />

                  <p className="mt-4 text-[#77726B]">
                    No active members found.
                  </p>
                </div>
              )}

              <div>
                <h2 className="text-[22px] font-semibold text-[#F5F3EF]">
                  Add Project Member
                </h2>

                <p className="text-[#7D7871] text-[13px] mt-2">
                  Assign employees directly to this project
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

            <div className="mt-6 flex flex-col gap-3">
              {members.map((user: any) => (
                <button
                  onClick={async () => {
                    const success = await connectMember(projectId, user._id);

                    if (!success) return;

                    onClose();
                  }}
                  key={user._id}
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
                  <h3 className="text-[#F5F3EF]">{user.name}</h3>

                  <p className="text-[#7D7871] text-[12px] mt-2">
                    {user.email}
                  </p>

                  <p className="text-[#AEB8FF] text-[12px] mt-1">{user.role}</p>
                </button>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default AddProjectMemberPanelManager;
