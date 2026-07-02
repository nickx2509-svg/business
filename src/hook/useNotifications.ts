"use client";

import { useEffect, useState } from "react";
import axios from "axios";
type Notification = {
  _id: string;
  type: string;
  title?: string;
  message: string;
  taskTitle: string;
  userName: string;
  createdAt: string;
  isRead: boolean;
};

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  async function fetchNotifications() {
    try {
      setLoading(true);

      const res = await axios.get("/api/notifications");

      setNotifications(res.data.notifications);
      setUnreadCount(res.data.unreadCount);
      console.log("NOTIFICATION:", res.data.notifications);
      console.log("UNREADCOUNT:", res.data.unreadCount);
    } catch (err) {
      console.log("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  }

  async function markAllRead() {
    try {
      await axios.patch("/api/notifications/read");

      setUnreadCount(0);
            console.log("UNREAD:", unreadCount);


      setNotifications((prev: any[]) =>
        prev.map((n) => ({
          ...n,
          isRead: true,
        })),
      );
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    fetchNotifications();
  }, []);

  return {
    notifications,
    unreadCount,
    loading,
    refetch: fetchNotifications,
    markAllRead,
  };
}
