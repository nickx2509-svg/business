// hook/useAssignees.ts
"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export type AssigneeData = {
  _id: string;
  name: string;
  email: string;
  role: string;
};

export function useAssignees() {
  const [assignees, setAssignees] = useState<AssigneeData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get("/api/assignees", { withCredentials: true })
      .then((res) => setAssignees(res.data.assignees))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return { assignees, loading };
}
