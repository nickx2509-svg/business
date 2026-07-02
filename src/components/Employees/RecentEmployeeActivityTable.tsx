import React from "react";

type Activity = {
  userName: string;
  taskTitle: string;
  teamName: string;
  status: string;
  createdAt: string;
};

type Props = {
  activities: Activity[];
};

function RecentEmployeeActivityTable({ activities }: Props) {
  return (
    <div className="mt-8">
      {activities.map((activity, index) => (
        <div key={index}>
          <div className="flex items-start gap-4 py-4">
            <div className="h-4 w-4 rounded-full mt-1.5 bg-[#438BF7]" />

            <div className="flex-1">
              <p className="text-[15px] leading-6 text-[#F5F3EF]">
                <span className="font-semibold">{activity.userName}</span>{" "}
                worked on{" "}
                <span className="text-[#438BF7]">{activity.taskTitle}</span>
              </p>

              <div className="flex items-center justify-between mt-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-[#A8A29E]">
                    {activity.teamName}
                  </span>

                  <span
                    className={`
                      px-2.5
                      py-1
                      rounded-full
                      text-[11px]
                      font-medium
                      border
                      ${
                        activity.status === "VERIFIED"
                          ? "bg-green-500/10 text-green-400 border-green-500/20"
                          : activity.status === "IN_FOCUS"
                            ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                            : activity.status === "PROOF_SUBMITTED"
                              ? "bg-purple-500/10 text-purple-400 border-purple-500/20"
                              : activity.status === "COMMITTED"
                                ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
                                : "bg-white/5 text-[#A8A29E] border-white/10"
                      }
                    `}
                  >
                    {activity.status}
                  </span>
                </div>

                <span className="text-sm text-[#A8A29E] font-mono">
                  {new Date(activity.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {index !== activities.length - 1 && (
            <div className="mx-7 h-px bg-[#444341]" />
          )}
        </div>
      ))}
    </div>
  );
}

export default RecentEmployeeActivityTable;
