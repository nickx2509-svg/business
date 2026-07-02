"use client";

type Props = {
  user: any;
  currentTask: any;
  stats: any;
};

function PeopleOverviewTab({ user, currentTask, stats }: Props) {
  return (
    <div className="flex flex-col gap-5">
      {/* TOP STATS */}

      <div className="grid grid-cols-4 gap-4">
        {/* FOCUS */}

        <div
          className="
            rounded-[22px]
            border border-[#343431]
            bg-[#1F1F1D]
            p-5
          "
        >
          <p className="text-[11px] text-[#7D7871] uppercase">Today Focus</p>

          <h3 className="text-[26px] text-[#F5F3EF] font-semibold mt-3">
            {stats?.todayFocusHours || 0}h
          </h3>

          <p className="text-[12px] text-[#8A847D] mt-2">
            Deep work tracked today
          </p>
        </div>

        {/* TASKS */}

        <div
          className="
            rounded-[22px]
            border border-[#343431]
            bg-[#1F1F1D]
            p-5
          "
        >
          <p className="text-[11px] text-[#7D7871] uppercase">Completed</p>

          <h3 className="text-[26px] text-[#F5F3EF] font-semibold mt-3">
            {stats?.completedTasks || 0}
          </h3>

          <p className="text-[12px] text-[#8A847D] mt-2">Verified workflows</p>
        </div>

        {/* STATUS */}

        <div
          className="
            rounded-[22px]
            border border-[#343431]
            bg-[#1F1F1D]
            p-5
          "
        >
          <p className="text-[11px] text-[#7D7871] uppercase">Current Status</p>

          <h3 className="text-[18px] text-[#A7D0DC] font-semibold mt-5">
            {stats?.currentTaskStatus || "IDLE"}
          </h3>

          <p className="text-[12px] text-[#8A847D] mt-3">Live workflow state</p>
        </div>

        {/* PRODUCTIVITY */}

        <div
          className="
            rounded-[22px]
            border border-[#343431]
            bg-[#1F1F1D]
            p-5
          "
        >
          <p className="text-[11px] text-[#7D7871] uppercase">Productivity</p>

          <h3 className="text-[26px] text-[#F5F3EF] font-semibold mt-3">
            {stats?.productivityScore || 0}%
          </h3>

          <p className="text-[12px] text-[#8A847D] mt-2">
            Operational efficiency
          </p>
        </div>
      </div>

      {/* CURRENT TASK */}

      <div
        className="
          rounded-[24px]
          border border-[#343431]
          bg-[#1F1F1D]
          p-6
        "
      >
        <p className="text-[11px] text-[#7D7871] uppercase">
          Current Assignment
        </p>

        <h2 className="text-[24px] text-[#F5F3EF] font-semibold mt-4">
          {user?.currentTask || "No active task"}
        </h2>

        <p className="text-[14px] text-[#8A847D] mt-3 leading-[1.8]">
          Real-time workforce execution and operational tracking.
        </p>
      </div>
    </div>
  );
}

export default PeopleOverviewTab;
