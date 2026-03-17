"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import axios from "axios";
import ToastContainer from "@/components/notifications/ToastContainer";
import { ToastData } from "@/components/notifications/ToastNotification";

type NotificationData = {
  _id: string;
  type: string;
  message: string;
  taskTitle: string;
  userName: string;
  createdAt: string;
  isRead: boolean;
};

type NotificationContextType = {
  unreadCount: number;
  notifications: NotificationData[];
  refetch: () => void;
};

const NotificationContext = createContext<NotificationContextType>({
  unreadCount: 0,
  notifications: [],
  refetch: () => {},
});

export function useNotificationContext() {
  return useContext(NotificationContext);
}

export default function NotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const prevIdsRef = useRef<Set<string>>(new Set());
  const isFirstFetch = useRef(true);
  const audioUnlocked = useRef(false);
  const soundRef = useRef<HTMLAudioElement | null>(null);

  // preload sound
  useEffect(() => {
    soundRef.current = new Audio("/sounds/notification.mp3");
    soundRef.current.volume = 0.5;
  }, []);

  // unlock audio on first click
  useEffect(() => {
    function unlock() {
      if (!audioUnlocked.current && soundRef.current) {
        soundRef.current
          .play()
          .then(() => {
            soundRef.current!.pause();
            soundRef.current!.currentTime = 0;
            audioUnlocked.current = true;
          })
          .catch(() => {});
      }
      document.removeEventListener("click", unlock);
    }
    document.addEventListener("click", unlock);
    return () => document.removeEventListener("click", unlock);
  }, []);

  function playSound() {
    if (!soundRef.current) return;
    soundRef.current.currentTime = 0;
    soundRef.current.play().catch(() => {});
  }

  function addToast(notification: NotificationData) {
    const toast: ToastData = {
      id: notification._id + Date.now().toString(),
      type: notification.type,
      taskTitle: notification.taskTitle,
      userName: notification.userName,
    };
    setToasts((prev) => [...prev, toast]);
  }

  function dismissToast(id: string) {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await axios.get("/api/notifications", {
        withCredentials: true,
      });

      const { notifications: newNotifs, unreadCount: newCount } = res.data;

      if (!Array.isArray(newNotifs)) return;

      const newIds = new Set<string>(
        newNotifs.map((n: NotificationData) => n._id),
      );

      if (isFirstFetch.current) {
        // first load — just store IDs, no toast, no sound
        prevIdsRef.current = newIds;
        isFirstFetch.current = false;
      } else {
        // subsequent fetches — find truly new ones
        const brandNew = newNotifs.filter(
          (n: NotificationData) => !prevIdsRef.current.has(n._id),
        );

        if (brandNew.length > 0) {
          playSound();
          brandNew.forEach((n: NotificationData) => addToast(n));
        }

        prevIdsRef.current = newIds;
      }

      setNotifications(newNotifs);
      setUnreadCount(newCount);
    } catch (err) {
      console.error("Notification fetch error:", err);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000); // poll every 15s
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  return (
    <NotificationContext.Provider
      value={{ unreadCount, notifications, refetch: fetchNotifications }}
    >
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </NotificationContext.Provider>
  );
}
