import { AlertTriangle, Flame, TrendingUp, Clock3, Target } from "lucide-react";

function AIInsightsCardEmployee() {
  const insights = [
    {
      icon: AlertTriangle,
      title: "3 Tasks Overdue",
      description: "Require immediate attention",
      badge: "HIGH",
      iconColor: "text-red-400",
    },
    {
      icon: Flame,
      title: "Nick Top Performer",
      description: "Completed 12 tasks this week",
      badge: "GOOD",
      iconColor: "text-orange-400",
    },
    {
      icon: TrendingUp,
      title: "Productivity +24%",
      description: "Engineering team improved",
      badge: "SUCCESS",
      iconColor: "text-green-400",
    },
    {
      icon: Clock3,
      title: "5 Tasks Inactive",
      description: "No activity for 3+ days",
      badge: "WARNING",
      iconColor: "text-yellow-400",
    },
    {
      icon: Target,
      title: "92% Completion Rate",
      description: "Monthly target on track",
      badge: "INFO",
      iconColor: "text-cyan-400",
    },
  ];

  return (
    <div className="h-[500px] rounded-2xl border border-default bg-[#272724] p-6">
      <h2 className="text-[24px] font-heading">AI Insights</h2>

      <div className="mt-6 space-y-3">
        {insights.map((item, index) => {
          const Icon = item.icon;

          return (
            <div
              key={index}
              className="
                p-3
                rounded-xl
                border
                border-white/5
                bg-white/[0.03]
              "
            >
              <div className="flex items-start justify-between">
                <div className="flex gap-3">
                  <div
                    className="
                      h-9
                      w-9
                      rounded-lg
                      bg-white/[0.04]
                      flex
                      items-center
                      justify-center
                    "
                  >
                    <Icon size={18} className={item.iconColor} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[#F5F3EF]">
                      {item.title}
                    </p>

                    <p className="text-xs text-[#A8A29E] mt-1">
                      {item.description}
                    </p>
                  </div>
                </div>

                <span
                  className="
                    text-[10px]
                    px-2
                    py-1
                    rounded-full
                    bg-white/[0.04]
                    border
                    border-white/10
                    text-[#A8A29E]
                  "
                >
                  {item.badge}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default AIInsightsCardEmployee;
