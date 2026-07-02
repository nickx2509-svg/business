import axios from "axios";
import { useEffect, useState } from "react";

type Activity = {
  userName: string;
  taskTitle: string;
  teamName: string;
  status: string;
  createdAt: string;
};
type RecentActivityData = {
  todayActivities: Activity[];
  weekActivities: Activity[];
  monthActivities: Activity[];
};

const useRecentActivity = () => {
  const [data, setData] = useState<RecentActivityData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchRecentActivity() {
    try {
      setLoading(true);
      const res = await axios.get("/api/dashboard/recent-activity");
      setData(res.data);
      setError(null);
    } catch (err) {
      setError("Failed to fetch recent activity");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    fetchRecentActivity();
  }, []);

  return { data, loading, error, fetchRecentActivity };
};
export default useRecentActivity;
