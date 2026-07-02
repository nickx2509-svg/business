import AIInsightsCard from "./AIInsightsCard";
import UpcomingDeadlineCard from "./UpcomingDeadlineCard";

function UpcomingDeadline() {
  return (
    <>
      <div className="text-[28px] text-[#F5F3EF] font-heading font-medium">
        Work Intelligence
      </div>

      <div className="grid grid-cols-[1.5fr_1fr] gap-5 mt-8">
        {/* 60% */}
        <UpcomingDeadlineCard />

        {/* 40% */}
        <AIInsightsCard />
      </div>
    </>
  );
}

export default UpcomingDeadline;
