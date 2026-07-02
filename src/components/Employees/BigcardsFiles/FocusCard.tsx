type Props = {
  task: {
    title: string;
    assignedBy: string;
    deadline: string;
    priority: string;
    status: string;
    actualMinutes?: number;
    expectedMinutes?: number;
  };
};


function FocusCard({ task }: Props) {
  const focusPercentage =
    task.expectedMinutes && task.expectedMinutes > 0
      ? Math.round(
          ((task.actualMinutes || 0) /
            task.expectedMinutes) *
            100,
        )
      : 0;
  return (
    <div
      className="
  h-full
  rounded-[20px]
  border
  border-[#438BF7]/40
  bg-[#272724]
  p-6
"
    >
      <div className="h-full flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-3 w-3 rounded-full bg-[#438BF7]" />

            <span className="text-[20px] font-semibold text-[#F5F3EF]">
              In Focus Now
            </span>
          </div>

          <div className="text-[32px] font-mono text-[#F5F3EF]">
            {task.actualMinutes || 0}m
          </div>
        </div>

        <div className="mt-8">
          <h2 className="text-[36px] font-heading text-[#F5F3EF]">
            {task.title}
          </h2>

          <p className="mt-3 text-[#A8A29E] text-[15px]">
            Assigned by {task.assignedBy} • Deadline:
            {new Date(task.deadline).toLocaleDateString()}
          </p>
        </div>

        <div className="mt-8">
          <div className="h-4 w-full rounded-full bg-[#171714] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#438BF7]"
              style={{
                width: `${focusPercentage}%`,
              }}
            />
          </div>

          <p className="mt-3 text-sm text-[#A8A29E]">
            {focusPercentage}% completed{" "}

          </p>
        </div>

        <div className="flex justify-end mt-8">
          <button
            className="
            px-8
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
            Stop Focus
          </button>
        </div>
      </div>
    </div>
  );
}

export default FocusCard;
