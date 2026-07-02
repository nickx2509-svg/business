import useRecentActivity from "../../hook/useRecentActivity";

type Props = {
  filter: string;
};

export default function RecentActivityTable({ filter }: Props) {
  const { data, loading } = useRecentActivity();

  const todayActivities = data?.todayActivities || [];
  const weekActivities = data?.weekActivities || [];
  const monthActivities = data?.monthActivities || [];

  let activities = [];

  if (filter === "Today") {
    activities = todayActivities;
  } else if (filter === "Week") {
    activities = weekActivities;
  } else if (filter === "Month") {
    activities = monthActivities;
  }

  if (loading) {
    return <div>Loading...</div>;
  }

  if (activities.length === 0) {
    return (
      <div className="mt-8 text-center text-[#A8A29E]">No recent activity</div>
    );
  }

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
          bg-white/5
          border
          border-white/10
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
