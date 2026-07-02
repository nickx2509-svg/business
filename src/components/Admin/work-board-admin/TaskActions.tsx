"use client";
import { toast } from "sonner";
import { useTaskActions } from "../../../hook/task/useTaskAction";
import { useCurrentUser } from "../../../hook/useCurrentUser";
type Props = {
  task?: any;
  refetch: () => void;
};

function TaskActions({ task, refetch }: Props) {
  const { commitTask, startTask, stopTask, verifyTask, loading } =
    useTaskActions();
  const { user } = useCurrentUser();

  const isAssignedUser = task?.assignedToUserId?._id === user?.id;

  const isAdmin = user?.role === "ADMIN";

  const isManager = user?.role === "MANAGER";

  const isEmployee = user?.role === "EMPLOYEE";
  return (
    <div
      className="
        mt-5
        rounded-[18px]
        bg-[#262625]
        border border-[#383834]
        p-4
      "
    >
      {/* HEADER */}

      <div className="mb-4">
        <h3 className="text-[15px] font-semibold text-[#F5F3EF]">Actions</h3>

        <p className="text-[12px] text-[#8A847D] mt-1">
          Workflow transitions and controls
        </p>
      </div>

      {/* ACTION BUTTONS */}

      <div className="flex flex-wrap gap-3">
        {/* QUEUED */}

        {task?.status === "QUEUED" && isAssignedUser && (
          <button
            disabled={loading}
            onClick={async () => {
              const res = await commitTask(task._id);

              if (res) {
                toast.success("Task committed");

                await refetch();
              }
            }}
            className="
              h-[40px]
              px-4
              rounded-[12px]
              bg-[rgba(184,138,74,0.10)]
              border border-[rgba(184,138,74,0.18)]
              text-[#D6AE6B]
              text-[13px]
              font-medium
              hover:bg-[rgba(184,138,74,0.16)]
              transition-all
            "
          >
            Start Task
          </button>
        )}

        {/* COMMITTED */}

        {task?.status === "COMMITTED" && isAssignedUser && (
          <button
            disabled={loading}
            onClick={async () => {
              const res = await startTask(task._id);

              if (res) {
                toast.success("Focus started");

                await refetch();
              }
            }}
            className="
              h-[40px]
              px-4
              rounded-[12px]
              bg-[rgba(120,98,180,0.10)]
              border border-[rgba(120,98,180,0.18)]
              text-[#B9A3F5]
              text-[13px]
              font-medium
              hover:bg-[rgba(120,98,180,0.16)]
              transition-all
            "
          >
            Move To Focus
          </button>
        )}

        {/* IN FOCUS */}

        {/* IN FOCUS */}

        {task?.status === "IN_FOCUS" && isAssignedUser && (
          <>
            {/* SUBMIT PROOF */}

            <button
              className="
        h-[40px]
        px-4
        rounded-[12px]
        bg-[rgba(188,122,72,0.10)]
        border border-[rgba(188,122,72,0.18)]
        text-[#E1A06A]
        text-[13px]
        font-medium
        hover:bg-[rgba(188,122,72,0.16)]
        transition-all
      "
            >
              Submit Proof
            </button>

            {/* STOP FOCUS */}

            <button
              disabled={loading}
              onClick={async () => {
                const res = await stopTask(task._id);

                if (res) {
                  toast.success("Focus stopped");

                  await refetch();
                }
              }}
              className="
        h-[40px]
        px-4
        rounded-[12px]
        bg-[rgba(120,98,180,0.10)]
        border border-[rgba(120,98,180,0.18)]
        text-[#B9A3F5]
        text-[13px]
        font-medium
        hover:bg-[rgba(120,98,180,0.16)]
        transition-all
        disabled:opacity-50
      "
            >
              Stop Focus
            </button>

            {/* BLOCK TASK */}

            <button
              className="
        h-[40px]
        px-4
        rounded-[12px]
        bg-[rgba(201,92,72,0.08)]
        border border-[rgba(201,92,72,0.14)]
        text-[#D97A66]
        text-[13px]
        font-medium
        hover:bg-[rgba(201,92,72,0.14)]
        transition-all
      "
            >
              Block Task
            </button>
          </>
        )}
        {/* PROOF SUBMITTED */}

        {task?.status === "PROOF_SUBMITTED" && (isAdmin || isManager) && (
          <>
            <button
              disabled={loading}
              onClick={async () => {
                const res = await verifyTask(task._id);

                if (res) {
                  toast.success("Task verified");

                  await refetch();
                }
              }}
              className="
                h-[40px]
                px-4
                rounded-[12px]
                bg-[rgba(92,138,114,0.10)]
                border border-[rgba(92,138,114,0.18)]
                text-[#7DB38D]
                text-[13px]
                font-medium
                hover:bg-[rgba(92,138,114,0.16)]
                transition-all
              "
            >
              Approve
            </button>

            <button
              className="
                h-[40px]
                px-4
                rounded-[12px]
                bg-[rgba(201,92,72,0.08)]
                border border-[rgba(201,92,72,0.14)]
                text-[#D97A66]
                text-[13px]
                font-medium
                hover:bg-[rgba(201,92,72,0.14)]
                transition-all
              "
            >
              Reject
            </button>

            <button
              className="
                h-[40px]
                px-4
                rounded-[12px]
                bg-[#2F2F2D]
                border border-[#44443F]
                text-[#C5C0BA]
                text-[13px]
                font-medium
                hover:bg-[#373734]
                transition-all
              "
            >
              Request Changes
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default TaskActions;
