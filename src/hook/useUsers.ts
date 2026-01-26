import axios from "axios";
import { useEffect, useState } from "react";

type User = {
  _id: string;
  name: string;
  email: string;
  role: "ADMIN" | "MANAGER" | "EMPLOYEE";
  status: "ACTIVE" | "INVITED" | "DISABLED";
  image?: string;
  createdAt: string;
};

export function useUsers() {
  const [users, setUsers] = useState<User[]>([]); // ✅ DEFAULT EMPTY ARRAY
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const res = await axios.get("/api/user");

        // ✅ VERY IMPORTANT: Always fallback to []
        setUsers(res.data?.users || []);
      } catch (err: any) {
        const message = err?.response?.data?.error || "Failed to load users";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  return { users, loading, error };
}
