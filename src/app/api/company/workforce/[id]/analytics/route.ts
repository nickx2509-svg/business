import { NextResponse } from "next/server";

export const GET = () => {
  return NextResponse.json({
    productivityScore: 0,
    todayFocusHours: 0,

    weeklyFocusData: [],
    weeklyTaskData: [],
  });
};
