"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuditLog } from "@/features/audit-log/hooks/use-audit-log";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import type { AuditAction } from "@/types";
import { cn } from "@/lib/utils";

const ACTION_STYLES: Record<
  AuditAction,
  { bg: string; text: string; label: string }
> = {
  create: {
    bg: "bg-green-100",
    text: "text-green-700",
    label: "Buat",
  },
  update: {
    bg: "bg-blue-100",
    text: "text-blue-700",
    label: "Update",
  },
  delete: {
    bg: "bg-red-100",
    text: "text-red-700",
    label: "Hapus",
  },
  approval: {
    bg: "bg-purple-100",
    text: "text-purple-700",
    label: "Approval",
  },
  status_change: {
    bg: "bg-yellow-100",
    text: "text-yellow-700",
    label: "Status",
  },
  login: {
    bg: "bg-gray-100",
    text: "text-gray-700",
    label: "Login",
  },
  logout: {
    bg: "bg-gray-100",
    text: "text-gray-700",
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

interface ReportAuditActivityProps {
  reportId: string;
}

export function ReportAuditActivity({ reportId }: ReportAuditActivityProps) {
  const { data, isLoading, isError } = useAuditLog({
    entityType: "master_report",
    pageSize: 50,
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Riwayat Perubahan</CardTitle>
          <p className="text-xs text-muted-foreground">
            Catatan perubahan status dan data pada laporan ini
          </p>
        </CardHeader>
        <CardContent>
          <LoadingSkeleton variant="table" count={3} />
        </CardContent>
      </Card>
    );
  }

  // Filter entries for this specific report
  const entries = (data?.data ?? []).filter(
    (entry) => entry.entityId === reportId,
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Riwayat Perubahan</CardTitle>
        <p className="text-xs text-muted-foreground">
          Catatan perubahan status dan data pada laporan ini
        </p>
      </CardHeader>
      <CardContent>
        {isError || entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <p className="text-sm">Aktivitas akan ditampilkan di sini</p>
          </div>
        ) : (
          <div className="space-y-0">
            {entries.slice(0, 10).map((activity, index) => {
              const style =
                ACTION_STYLES[activity.action] ?? ACTION_STYLES.update;
              return (
                <div key={activity.id} className="flex gap-3 py-3">
                  {/* Timeline dot and line */}
                  <div className="flex flex-col items-center">
                    <div
                      className={cn(
                        "h-2.5 w-2.5 rounded-full shrink-0 mt-1.5 ring-2 ring-background",
                        style.bg,
                      )}
                    />
                    {index < Math.min(entries.length, 10) - 1 && (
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
                        className={cn(
                          "inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-medium",
                          style.bg,
                          style.text,
                        )}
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
          </div>
        )}
      </CardContent>
    </Card>
  );
}
