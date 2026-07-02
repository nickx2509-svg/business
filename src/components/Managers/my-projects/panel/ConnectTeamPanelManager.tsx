"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Network, Users, X } from "lucide-react";

import { useManagerProjectConnectTeam } from "../../../../hook/manager/projects/useManagerProjectConnectTeam";
import { useManagerTeamList } from "../../../../hook/manager/projects/useManagerTeamList";

type Props = {
  open: boolean;
  onClose: () => void;
  projectId: string;
};

function ConnectTeamPanelManager({ open, onClose, projectId }: Props) {
  console.log(projectId);
  const { teams, loading: loadingTeams } = useManagerTeamList(projectId);
  const { connectTeam, loading } = useManagerProjectConnectTeam();

  async function handleConnect(teamId: string) {
    console.log(typeof projectId);
    console.log(projectId);
    const success = await connectTeam(projectId, teamId);

    if (!success) return;

    onClose();
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* BACKDROP */}

          <motion.div
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="
              fixed
              inset-0
              bg-black/30
              backdrop-blur-[2px]
              z-40
            "
          />

          {/* PANEL */}

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.22 }}
            className="
              fixed
              top-[110px]
              right-[40px]
              z-50

              w-[520px]

              rounded-[28px]

              border border-[#343431]

              bg-[#1F1F1D]

              overflow-hidden
            "
          >
            {/* HEADER */}

            <div className="p-6 border-b border-[#343431] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="
                    w-12
                    h-12

                    rounded-[16px]

                    bg-[rgba(109,178,248,0.10)]

                    border border-[rgba(109,178,248,0.18)]

                    flex
                    items-center
                    justify-center
                  "
                >
                  <Network size={20} className="text-[#8ABEF5]" />
                </div>

                <div>
                  <h2 className="text-[20px] font-semibold text-[#F5F3EF]">
                    Connect Team
                  </h2>

                  <p className="text-[#7D7871] text-[13px] mt-1">
                    Select one of your managed teams.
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
                "
              >
                <X size={16} className="text-[#A19B94]" />
              </button>
            </div>

            {/* BODY */}

            <div
              className="
                max-h-[420px]

                overflow-y-auto

                p-6

                space-y-3
              "
            >
              {loadingTeams && (
                <div className="text-center py-10 text-[#77726B]">
                  Loading teams...
                </div>
              )}

              {!loadingTeams && teams.length === 0 && (
                <div className="text-center py-10">
                  <Users size={28} className="mx-auto text-[#55514D]" />

                  <p className="mt-4 text-[#77726B]">No active teams found.</p>
                </div>
              )}

              {!loadingTeams &&
                teams.map((team: any) => (
                  <button
                    key={team._id}
                    disabled={loading}
                    onClick={() => handleConnect(team._id)}
                    className="
                      w-full

                      p-5

                      rounded-[18px]

                      border border-[#343431]

                      bg-[#252522]

                      text-left

                      hover:bg-[#2B2B28]
                      hover:border-[#474742]

                      transition-all
                    "
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-[#F5F3EF] font-medium">
                          {team.name}
                        </h3>

                        <p className="text-[#7D7871] text-[12px] mt-2">
                          Manager • {team.manager}
                        </p>

                        <p className="text-[#7D7871] text-[12px] mt-1">
                          {team.memberCount} Members
                        </p>
                      </div>

                      <div
                        className="
                          px-3
                          h-[30px]

                          rounded-full

                          bg-[rgba(109,178,248,0.10)]

                          border border-[rgba(109,178,248,0.18)]

                          flex
                          items-center

                          text-[11px]

                          text-[#8ABEF5]
                        "
                      >
                        Connect
                      </div>
                    </div>
                  </button>
                ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default ConnectTeamPanelManager;
