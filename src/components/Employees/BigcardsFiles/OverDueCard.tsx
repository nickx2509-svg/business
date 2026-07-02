type Props = {
  state: "OVERDUE_NOT_STARTED" | "OVERDUE_IN_PROGRESS";

  task: {
    title: string;
    assignedBy: string;
    deadline: string;
    status: string;
    priority: string;
    actualMinutes?: number;
    expectedMinutes?: number;
  };
};

function OverDueCard({ task, state }: Props) {
  const deadlineTime = new Date(task.deadline).getTime();

  const overdueHours = Math.floor(
    (new Date().getTime() - deadlineTime) / (1000 * 60 * 60),
  );

  const progress =
    task.expectedMinutes && task.expectedMinutes > 0
      ? Math.round(((task.actualMinutes || 0) / task.expectedMinutes) * 100)
      : 0;

  return (
    <div
      className="
        h-[400px]
        rounded-[20px]
        border
        border-red-500/40
        bg-[#272724]
        p-6
      "
    >
      <div className="h-full flex flex-col justify-between">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-3 w-3 rounded-full bg-red-500" />

            <span className="text-[20px] font-semibold text-[#F5F3EF]">
              Overdue Task
            </span>
          </div>

          <span
            className="
              px-3
              py-1
              rounded-full
              text-xs
              font-medium
              bg-red-500/10
              text-red-400
            "
          >
            {task.status}
          </span>
        </div>

        {/* Task */}
        <div className="mt-6">
          <h2 className="text-[36px] font-heading text-[#F5F3EF]">
            {task.title}
          </h2>

          <p className="mt-3 text-[#A8A29E]">Assigned by {task.assignedBy}</p>
        </div>

        {/* OVERDUE_NOT_STARTED */}
        {state === "OVERDUE_NOT_STARTED" && (
          <div
            className="
              mt-6
              p-4
              rounded-xl
              border
              border-red-500/20
              bg-red-500/5
            "
          >
            <p className="text-red-400 font-medium">Task was never started</p>

            <p className="text-sm text-[#A8A29E] mt-1">
              Overdue by {overdueHours} hours
            </p>
          </div>
        )}

        {/* OVERDUE_IN_PROGRESS */}
        {state === "OVERDUE_IN_PROGRESS" && (
          <div className="mt-6">
            <div className="h-4 w-full rounded-full bg-[#171714] overflow-hidden">
              <div
                className="h-full bg-red-500"
                style={{
                  width: `${progress}%`,
                }}
              />
            </div>

            <p className="mt-3 text-sm text-[#A8A29E]">{progress}% completed</p>

            <div
              className="
                mt-4
                p-4
                rounded-xl
                border
                border-red-500/20
                bg-red-500/5
              "
            >
              <p className="text-red-400 font-medium">
                Overdue by {overdueHours} hours
              </p>

              <p className="text-sm text-[#A8A29E] mt-1">
                Work was started but not finished
              </p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 mt-6">
          <button
            className="
              px-5
              py-3
              rounded-xl
              border
              border-white/10
              text-[#A8A29E]
              hover:bg-white/[0.04]
              transition
            "
          >
            View Task
          </button>

          {state === "OVERDUE_NOT_STARTED" ? (
            <button
              className="
                px-6
                py-3
                rounded-xl
                bg-red-500/20
                text-red-400
                border
                border-red-500/20
                hover:bg-red-500/30
                transition
              "
            >
              Start Task
            </button>
          ) : (
            <button
              className="
                px-6
                py-3
                rounded-xl
                bg-red-500/20
                text-red-400
                border
                border-red-500/20
                hover:bg-red-500/30
                transition
              "
            >
              Submit Proof
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default OverDueCard;
