import React from "react";
import AIInsightsCardEmployee from "./AIInsightsCardEmployee";
import UpcomingDeadlineCardEmployee from "./UpcomingDeadlineCardEmployee";

function UpcomingDeadlineEmployee() {
  return (
    <>
      <div className="text-[28px] text-[#F5F3EF] font-heading font-medium">
        Work Intelligence
      </div>
      <div className="grid grid-cols-[1.5fr_1fr] gap-5 mt-8">
        <UpcomingDeadlineCardEmployee />
        <AIInsightsCardEmployee />
      </div>
    </>
  );
}

export default UpcomingDeadlineEmployee;
