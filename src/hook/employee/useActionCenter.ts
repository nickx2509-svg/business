"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { ActionItem, ActionTab, UserRole } from "../../types/actionCenter";
import { useTaskActions } from "../task/useTaskAction";

export interface UseActionCenterResult {
  items: ActionItem[];
  loading: boolean;
  countByTab: Record<ActionTab, number>;
  totalCount: number;
  /**
   * Handles every action EXCEPT TASK_START. Starting a focus task can mean
   * pausing another one first and needs user confirmation, so that flow is
   * owned by the caller (ActionCenter) via WorkModal + removeItem/refetch
   * below, instead of firing here.
   */
  handleAction: (item: ActionItem) => void;
  /** Optimistically remove a row from the list (e.g. after WorkModal confirms a start). */
  removeItem: (id: string) => void;
  /** Re-fetch the list from /api/action-center. */
  refetch: () => void;
}

export function useActionCenter(role: UserRole): UseActionCenterResult {
  const [items, setItems] = useState<ActionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { commitTask } = useTaskActions();

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get("/api/action-center");
      setItems(res.data?.items || []);
    } catch (err) {
      console.error("ACTION_CENTER_FETCH_ERROR:", err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems, role]);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const handleAction = useCallback(
    async (item: ActionItem) => {
      if (item.readOnly) return;

      // TASK_START is handled by ActionCenter via WorkModal — see its
      // handleRowAction / handleStartFocus. Ignore it here so the API
      // never gets called twice (once here, once from the modal).
      if (item.category === "TASK_START") return;

      // optimistic remove — refetch corrects it if the call actually fails
      removeItem(item.id);

      try {
        if (item.category === "TASK_COMMIT" && item.taskId) {
          await commitTask(item.taskId);
        }
        // PROOF_REVIEW / APPROVAL / ORG_ISSUE should open a dedicated review
        // modal/page (needs reviewNote, rating, etc.) — wire those routes in
        // once that UI exists. For now they just clear from the list.
      } catch (err) {
        console.error("ACTION_CENTER_ACTION_ERROR:", err);
        fetchItems();
      }
    },
    [commitTask, fetchItems, removeItem],
  );

  const countByTab: Record<ActionTab, number> = {
    priority: items.filter((i) => i.tab === "priority" && !i.readOnly).length,
    reviews: items.filter((i) => i.tab === "reviews" && !i.readOnly).length,
    organization: items.filter((i) => i.tab === "organization" && !i.readOnly)
      .length,
  };

  const totalCount = Object.values(countByTab).reduce((a, b) => a + b, 0);

  return {
    items,
    loading,
    countByTab,
    totalCount,
    handleAction,
    removeItem,
    refetch: fetchItems,
  };
}
