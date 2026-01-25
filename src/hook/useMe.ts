import { useEffect, useState } from "react";
import axios from "axios";

type Me = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "MANAGER" | "EMPLOYEE";
  companyId?: string;
  status: ["ACTIVE", "INVITED", "DISABLED"];
  image?: string;
};

export function useMe() {
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMe = async () => {
      try {
        setLoading(true);
        const res = await axios.get("/api/me");
        setMe(res.data);
      } catch (err: any) {
        const message = err?.response?.data?.error || "Failed to load user";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchMe();
  }, []);

  return { me, loading, error };
}
