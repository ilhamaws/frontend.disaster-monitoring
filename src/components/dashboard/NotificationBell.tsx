"use client";

import { Bell } from "lucide-react";
import { useNotificationStore } from "@/stores/notification-store";
import { Badge } from "@/components/ui/badge";

interface NotificationBellProps {
  onClick: () => void;
}

export function NotificationBell({ onClick }: NotificationBellProps) {
  const unreadCount = useNotificationStore((state) => state.unreadCount);

  return (
    <button
      onClick={onClick}
      className="relative flex items-center justify-center h-9 w-9 rounded-md hover:bg-accent transition-colors"
      aria-label="Notifications"
    >
      <Bell className="h-4 w-4" />
      {unreadCount > 0 && (
        <Badge
          variant="destructive"
          className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1 text-[10px] flex items-center justify-center"
        >
          {unreadCount > 99 ? "99+" : unreadCount}
        </Badge>
      )}
    </button>
  );
}
