import React from "react";

type Props = {
  title: string;
  value: string | number;
};
function EmployeeStatsCard({ title, value }: Props) {
  return (
    <div
      className="
        h-[160px]
        rounded-[20px]
        border
        border-default
        bg-[#272724]
        p-5
      "
    >
      <div className="flex items-center justify-center flex-col">
        <p className="text-sm font-sans text-[#A8A29E]">{title}</p>
        <h2 className="mt-4 text-[52px] font-heading text-[#F5F3EF]">
          {value}
        </h2>
      </div>
    </div>
  );
}

export default EmployeeStatsCard;
