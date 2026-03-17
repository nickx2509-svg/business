"use client";

import axios from "axios";
import { useEffect, useRef, useState } from "react";

export type NotificationData = {
  _id: string;
  type: string;
  message: string;
  taskTitle: string;
  userName: string;
  createdAt: string;
  isRead: boolean;
};

export function useNotifications() {
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const prevCountRef = useRef(0);

  async function fetchNotifications() {
    try {
      const res = await axios.get("/api/notifications", {
        withCredentials: true,
      });

      const { notifications: newNotifs, unreadCount: newCount } = res.data;

      prevCountRef.current = newCount;
      setNotifications(newNotifs);
      setUnreadCount(newCount);
    } catch (err) {
      console.error("Notifications error:", err);
    } finally {
      setLoading(false);
    }
  }

  // ← THIS WAS MISSING
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  return { notifications, unreadCount, loading, refetch: fetchNotifications };
}
