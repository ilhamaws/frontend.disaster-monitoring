"use client";

import { useState } from "react";
import Link from "next/link";
import { useRecentActivities } from "@/features/dashboard/hooks/use-dashboard";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import type { AuditAction } from "@/types";

const ACTION_STYLES: Record<
  AuditAction,
  { bg: string; text: string; label: string }
> = {
  create: {
    bg: "bg-green-100 dark:bg-green-950",
    text: "text-green-700 dark:text-green-300",
    label: "Buat",
  },
  update: {
    bg: "bg-blue-100 dark:bg-blue-950",
    text: "text-blue-700 dark:text-blue-300",
    label: "Update",
  },
  delete: {
    bg: "bg-red-100 dark:bg-red-950",
    text: "text-red-700 dark:text-red-300",
    label: "Hapus",
  },
  approval: {
    bg: "bg-purple-100 dark:bg-purple-950",
    text: "text-purple-700 dark:text-purple-300",
    label: "Approval",
  },
  status_change: {
    bg: "bg-yellow-100 dark:bg-yellow-950",
    text: "text-yellow-700 dark:text-yellow-300",
    label: "Status",
  },
  login: {
    bg: "bg-gray-100 dark:bg-gray-800",
    text: "text-gray-700 dark:text-gray-300",
    label: "Login",
  },
  logout: {
    bg: "bg-gray-100 dark:bg-gray-800",
    text: "text-gray-700 dark:text-gray-300",
    label: "Logout",
  },
};

function formatRelativeTime(timestamp: string): string {
  const now = new Date();
  const date = new Date(timestamp);
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMinutes < 1) return "Baru saja";
  if (diffMinutes < 60) return `${diffMinutes} menit lalu`;
  if (diffHours < 24) return `${diffHours} jam lalu`;
  if (diffDays < 7) return `${diffDays} hari lalu`;
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

export function RecentActivities() {
  // Fetch more to filter, since we only show master_report activities
  const { data, isLoading, isError } = useRecentActivities(50);

  if (isLoading) {
    return <LoadingSkeleton variant="table" count={5} />;
  }

  if (isError || !data) {
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-4 text-sm text-destructive">
        Gagal memuat aktivitas terbaru.
      </div>
    );
  }

  // Only show master_report activities
  const reportActivities = data
    .filter((a) => a.entityType === "master_report")
    .slice(0, 10);

  if (reportActivities.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-4 text-center">
        Belum ada aktivitas laporan.
      </p>
    );
  }

  return (
    <div className="space-y-0">
      {reportActivities.map((activity, index) => {
        const style = ACTION_STYLES[activity.action] ?? ACTION_STYLES.update;
        return (
          <div key={activity.id} className="flex gap-3 py-3">
            {/* Timeline dot and line */}
            <div className="flex flex-col items-center">
              <div
                className={`h-2.5 w-2.5 rounded-full shrink-0 mt-1.5 ${style.bg} ring-2 ring-background`}
              />
              {index < reportActivities.length - 1 && (
                <div className="w-px flex-1 bg-border mt-1" />
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0 pb-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium truncate">
                  {activity.userName}
                </span>
                <span
                  className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-medium ${style.bg} ${style.text}`}
                >
                  {style.label}
                </span>
              </div>
              <p className="text-xs text-muted-foreground truncate mt-0.5">
                {activity.entityName}
              </p>
              <p className="text-[11px] text-muted-foreground/70 mt-0.5">
                {formatRelativeTime(activity.timestamp)}
              </p>
            </div>
          </div>
        );
      })}

      {/* Link to full audit log */}
      <div className="pt-3 border-t border-border">
        <Link
          href="/audit-log"
          className="text-xs text-primary hover:underline font-medium"
        >
          Lihat semua aktivitas →
        </Link>
      </div>
    </div>
  );
}
