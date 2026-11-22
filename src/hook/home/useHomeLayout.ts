"use client";

import { useCallback, useEffect, useState } from "react";
import { api, get, del } from "../../lib/api/api-client";

type Layout = { order: string[]; hidden: string[]; custom: boolean };

export function useHomeLayout() {
  const [layout, setLayout] = useState<Layout | null>(null);
  const load = useCallback(async () => {
    try { setLayout(await get<Layout>("/api/home/layout")); } catch { setLayout({ order: [], hidden: [], custom: false }); }
  }, []);
  useEffect(() => { load(); }, [load]);

  /* These throw on failure. The caller shows the message. */
  const save = async (order: string[], hidden: string[]) => { await api.put("/api/home/layout", { order, hidden }); await load(); };
  const reset = async () => { await del("/api/home/layout"); await load(); };
  return { layout, save, reset };
}