"use client";

import { useRef, useEffect } from "react";
import {
  Bell,
  CheckCheck,
  GitPullRequest,
  AlertTriangle,
  UserCheck,
} from "lucide-react";
import { useNotificationStore } from "@/stores/notification-store";
import { Badge } from "@/components/ui/badge";

interface NotificationPanelProps {
  open: boolean;
  onClose: () => void;
}

function getRelativeTime(dateStr: string): string {
  const now = Date.now();
  const date = new Date(dateStr).getTime();
  const diff = now - date;

  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} hari lalu`;

  const weeks = Math.floor(days / 7);
  if (weeks < 4) return `${weeks} minggu lalu`;

  return `${Math.floor(days / 30)} bulan lalu`;
}

function getTypeIcon(type: string) {
  switch (type) {
    case "assignment":
      return <UserCheck className="h-3.5 w-3.5" />;
    case "status_change":
      return <GitPullRequest className="h-3.5 w-3.5" />;
    case "revision":
      return <AlertTriangle className="h-3.5 w-3.5" />;
    case "verification":
      return <CheckCheck className="h-3.5 w-3.5" />;
    default:
      return <Bell className="h-3.5 w-3.5" />;
  }
}

function getTypeBadgeVariant(type: string) {
  switch (type) {
    case "assignment":
      return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
    case "status_change":
      return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
    case "revision":
      return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
    case "verification":
      return "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400";
    default:
      return "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400";
  }
}

function getTypeLabel(type: string) {
  switch (type) {
    case "assignment":
      return "Penugasan";
    case "status_change":
      return "Status";
    case "revision":
      return "Revisi";
    case "verification":
      return "Verifikasi";
    default:
      return type;
  }
}

export function NotificationPanel({ open, onClose }: NotificationPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const notifications = useNotificationStore((state) => state.notifications);
  const markAsRead = useNotificationStore((state) => state.markAsRead);
  const markAllAsRead = useNotificationStore((state) => state.markAllAsRead);
  const unreadCount = useNotificationStore((state) => state.unreadCount);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        panelRef.current &&
        !panelRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    }

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      className="absolute top-full right-0 mt-2 w-80 sm:w-96 bg-card border border-border rounded-lg shadow-lg z-50 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h3 className="text-sm font-semibold">Notifikasi</h3>
        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="text-xs text-primary hover:underline font-medium"
          >
            Tandai semua dibaca
          </button>
        )}
      </div>

      {/* Notification list */}
      <div className="max-h-80 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
            <Bell className="h-8 w-8 text-muted-foreground/50 mb-2" />
            <p className="text-sm text-muted-foreground">
              Tidak ada notifikasi
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {notifications.slice(0, 20).map((notification) => (
              <li
                key={notification.id}
                className={`px-4 py-3 hover:bg-accent/50 transition-colors cursor-pointer ${
                  !notification.read ? "bg-accent/20" : ""
                }`}
                onClick={() => {
                  if (!notification.read) {
                    markAsRead(notification.id);
                  }
                }}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <Badge
                        variant="outline"
                        className={`text-[10px] px-1.5 py-0 h-4 gap-1 font-normal border-0 ${getTypeBadgeVariant(notification.type)}`}
                      >
                        {getTypeIcon(notification.type)}
                        {getTypeLabel(notification.type)}
                      </Badge>
                      {!notification.read && (
                        <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                      )}
                    </div>
                    <p className="text-sm font-medium truncate">
                      {notification.title}
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                      {notification.message}
                    </p>
                    <p className="text-[11px] text-muted-foreground/70 mt-1">
                      {getRelativeTime(notification.createdAt)}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
