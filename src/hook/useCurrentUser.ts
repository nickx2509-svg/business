"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export function useCurrentUser() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const res = await axios.get("/api/current-user");

      setUser(res.data.user);
    };

    fetchUser();
  }, []);

  return { user };
}
