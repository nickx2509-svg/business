"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import { useCurrentUser } from "./useCurrentUser";

export function usePeople() {
  const [people, setPeople] = useState<string[]>([]);

  const { user: currentUser } = useCurrentUser();

  async function fetchPeople() {
    try {
      const res = await axios.get("/api/company/people");

      const names: string[] = res.data.people.map(
        (item: any) => item.userId?.name || "Unknown",
      );

      // REMOVE CURRENT USER NAME
      const filteredNames = names.filter(
        (name: string) => name !== currentUser?.name,
      );

      // REMOVE DUPLICATES
      const uniqueNames: string[] = [...new Set(filteredNames)];

      setPeople(["All People", "My Work", ...uniqueNames]);
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    fetchPeople();
  }, [currentUser]);

  return { people };
}
