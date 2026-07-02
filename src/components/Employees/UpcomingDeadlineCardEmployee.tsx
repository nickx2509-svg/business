import React from "react";
import UpcomingDeadlineTableEmployee from "./UpcomingDeadlineTableEmployee";

function UpcomingDeadlineCardEmployee() {
  return (
    <div className="h-[650px] rounded-2xl border border-default bg-[#272724] p-6 relative">
      <h2 className="text-[24px] font-heading">Upcoming Deadlines</h2>
      <UpcomingDeadlineTableEmployee />
    </div>
  );
}

export default UpcomingDeadlineCardEmployee;
