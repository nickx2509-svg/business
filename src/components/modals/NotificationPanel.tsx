"use client";

type Notification = {
  _id: string;
  type: string;
  message: string;
  taskTitle: string;
  userName: string;
  createdAt: string;
  isRead: boolean;
  title?: string;
};

const typeLabel: Record<string, string> = {
  TASK_ASSIGNED: "Task Assigned",
  TASK_VERIFIED: "Task Verified",
  TASK_REJECTED: "Task Rejected",
  TASK_PROOF_SUBMITTED: "Proof Submitted",
  TASK_COMPLETED: "Task Completed",
  TASK_OVERDUE: "Task Overdue",
  URGENT_MESSAGE: "Urgent Message",
  SYSTEM: "System Notification",
};

const typeColor: Record<string, string> = {
  TASK_ASSIGNED: "#438BF7",
  TASK_VERIFIED: "#52C48A",
  TASK_REJECTED: "#E86060",
  TASK_PROOF_SUBMITTED: "#E8884A",
  TASK_COMPLETED: "#8B5CF6",
  TASK_OVERDUE: "#F97316",
  URGENT_MESSAGE: "#EF4444",
  SYSTEM: "#94A3B8",
};

function timeAgo(dateStr: string) {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

type Props = {
  notifications: Notification[];
  loading: boolean;
  onClose: () => void;
};

function NotificationPanel({ notifications, loading, onClose }: Props) {
  return (
    <>
      {/* invisible backdrop to close on outside click */}
      <div onClick={onClose} className="fixed inset-0 z-40" />

      {/* panel — positioned absolute relative to header button */}
      <div className="absolute right-0 top-[52px] w-[340px] bg-[#2A2A27] border border-[#363632] rounded-xl shadow-2xl z-50 overflow-hidden">
        {/* header */}
        <div className="flex items-center justify-between px-4 h-11 border-b border-[#363632]">
          <span className="text-[13px] font-semibold text-[#F5F3EF]">
            Notifications
          </span>
          <button
            onClick={onClose}
            className="text-[#504E4A] hover:text-[#F5F3EF] text-lg cursor-pointer transition-colors"
          >
            ✕
          </button>
        </div>

        {/* list */}
        <div className="max-h-[380px] overflow-y-auto">
          {loading && (
            <p className="text-center text-[12px] text-[#504E4A] py-8">
              Loading...
            </p>
          )}

          {!loading && notifications.length === 0 && (
            <p className="text-center font-sans text-[12px] text-[#504E4A] py-8">
              No notifications yet
            </p>
          )}

          {!loading &&
            notifications.map((n) => (
              <div
                key={n._id}
                className={`flex gap-3 px-4 py-3 border-b border-[#363632]/50 hover:bg-white/5 transition-colors
                ${!n.isRead ? "bg-white/[0.02]" : ""}`}
              >
                {/* colored dot */}
                <div
                  className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                  style={{ background: typeColor[n.type] ?? "#8A8780" }}
                />

                {/* content */}
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] text-[#F5F3EF] leading-snug">
                    <span className="font-medium">{n.userName}</span>
                    {" · "}
                    <span style={{ color: typeColor[n.type] ?? "#8A8780" }}>
                      {typeLabel[n.type] ?? n.type}
                    </span>
                  </p>
                  <p className="text-[11px] text-[#A8A29E] mt-0.5 truncate">
                    {n.taskTitle}
                  </p>
                  <p className="text-[10px] text-[#504E4A] mt-1">
                    {timeAgo(n.createdAt)}
                  </p>
                </div>

                {/* unread dot */}
                {!n.isRead && (
                  <div className="w-1.5 h-1.5 rounded-full bg-[#E8884A] mt-2 flex-shrink-0" />
                )}
              </div>
            ))}
        </div>
      </div>
    </>
  );
}
export default NotificationPanel;
