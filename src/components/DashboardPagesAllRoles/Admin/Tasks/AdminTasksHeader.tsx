"use client";

import { useState } from "react";
import CreateTaskModal from "../../Layout/models/CreateTaskModel";

type Props = {
  name: string;
  totalCount: number;
  refetch: () => void;
};

export default function AdminTaskHeader({ name, totalCount, refetch }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-[20px] font-medium text-foreground">All Tasks</h1>
          <p className="text-[13px] text-muted mt-1">
            {totalCount} task{totalCount !== 1 ? "s" : ""} across your company,{" "}
            {name}
          </p>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="text-[12px] px-4 py-2 rounded-lg transition-colors"
          style={{
            background: "#1e1640",
            color: "#8b7cf6",
            border: "1px solid #2d2358",
          }}
        >
          + New Task
        </button>
      </div>

      {open && (
        <CreateTaskModal onClose={() => setOpen(false)} onSuccess={refetch} />
      )}
    </>
  );
}
// ```

// ---

// ## What is next — full table

// | Step | What | Needs | Status |
// |---|---|---|---|
// | ✅ | Sidebar | — | Done |
// | ✅ | Employee My Day | useTask | Done |
// | ✅ | Employee Tasks | useTask | Done |
// | ✅ | Employee Overview | useTask | Done |
// | ✅ | Manager Tasks | useTask | Done |
// | ✅ | Manager Team | useTeam | Done |
// | ✅ | Manager Overview | useTask + useTeam | Done |
// | ✅ | Admin Tasks | useTask | Done |
// | ✅ | Admin Overview | useAdminOverview | Done |
// | ✅ | Admin Employees | useEmployees | Done |
// | ✅ | Admin Invites | useInvites | Done |
// | ✅ | Create Task Modal | useCreateTask + useAssignees | Done |
// | ⬅️ | Performance page | new API + calculation | **Next** |
// | ❌ | Activity page | TaskEvent model | After performance |
// | ❌ | Settings page | User model update | After activity |
// | ❌ | AI Coach | Claude API | Last |
// | ❌ | Realtime | WebSockets | Last |

// ---

// ## What Performance page needs

// | Data | Where it comes from |
// |---|---|
// | Score 0-100 | calculated from tasks — verified vs total vs rejected vs overdue |
// | Weekly graph | tasks grouped by day for last 7 days |
// | Total completed | count VERIFIED tasks |
// | Total rejected | count REJECTED tasks |
// | On time rate | verified before deadline / total verified |
// | Streak | consecutive days with at least 1 verified task |

// **New API needed:**
// ```;
// GET / api / performance;
