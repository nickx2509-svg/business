"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export function useUnits() {
  const [units, setUnits] = useState<string[]>([]);

  async function fetchUnits() {
    const res = await axios.get("/api/company/units");

    const names = res.data.units.map((item: any) => item.name);

    setUnits(["All Units", ...names]);
  }

  useEffect(() => {
    fetchUnits();
  }, []);

  return { units };
}
