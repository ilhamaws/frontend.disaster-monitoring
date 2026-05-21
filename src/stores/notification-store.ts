import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Notification } from "@/types";

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
}

interface NotificationActions {
  addNotification: (
    notification: Omit<Notification, "id" | "createdAt" | "read">,
  ) => void;
  markAsRead: (notificationId: string) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void;
  getUnreadCount: () => number;
}

export type NotificationStore = NotificationState & NotificationActions;

function computeUnreadCount(notifications: Notification[]): number {
  return notifications.filter((n) => !n.read).length;
}

export const useNotificationStore = create<NotificationStore>()(
  persist(
    (set, get) => ({
      // State
      notifications: [],
      unreadCount: 0,

      // Actions
      addNotification: (
        notification: Omit<Notification, "id" | "createdAt" | "read">,
      ) => {
        const newNotification: Notification = {
          ...notification,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          read: false,
        };

        set((state) => {
          const notifications = [newNotification, ...state.notifications];
          return {
            notifications,
            unreadCount: computeUnreadCount(notifications),
          };
        });
      },

      markAsRead: (notificationId: string) => {
        set((state) => {
          const notifications = state.notifications.map((n) =>
            n.id === notificationId ? { ...n, read: true } : n,
          );
          return {
            notifications,
            unreadCount: computeUnreadCount(notifications),
          };
        });
      },

      markAllAsRead: () => {
        set((state) => {
          const notifications = state.notifications.map((n) => ({
            ...n,
            read: true,
          }));
          return {
            notifications,
            unreadCount: 0,
          };
        });
      },

      clearNotifications: () => {
        set({ notifications: [], unreadCount: 0 });
      },

      getUnreadCount: () => {
        return get().unreadCount;
      },
    }),
    {
      name: "notification-storage",
      partialize: (state) => ({
        notifications: state.notifications,
      }),
      onRehydrateStorage: () => {
        return (state) => {
          if (state) {
            state.unreadCount = computeUnreadCount(state.notifications);
          }
        };
      },
    },
  ),
);
