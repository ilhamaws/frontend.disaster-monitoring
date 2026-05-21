"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TICKET_STATUS_COLORS } from "@/constants/ui";
import type { Ticket, TicketStatus } from "@/types";
import { cn } from "@/lib/utils";

interface ProgressStatsProps {
  tickets: Ticket[];
}

const ALL_STATUSES: TicketStatus[] = [
  "todo",
  "in_progress",
  "on_review",
  "revision",
  "done",
];

export function ProgressStats({ tickets }: ProgressStatsProps) {
  const total = tickets.length;
  const doneCount = tickets.filter((t) => t.status === "done").length;
  const completionPercentage =
    total > 0 ? Math.round((doneCount / total) * 100) : 0;

  const countByStatus: Record<TicketStatus, number> = {
    todo: 0,
    in_progress: 0,
    on_review: 0,
    revision: 0,
    done: 0,
  };

  for (const ticket of tickets) {
    if (countByStatus[ticket.status] !== undefined) {
      countByStatus[ticket.status]++;
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Progress Tiket</CardTitle>
      </CardHeader>
      <CardContent>
        {total === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            Belum ada tiket untuk laporan ini.
          </p>
        ) : (
          <div className="space-y-4">
            {/* Overall completion */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">
                  Penyelesaian Keseluruhan
                </span>
                <span className="text-sm font-semibold">
                  {completionPercentage}%
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-green-500 transition-all duration-500"
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {doneCount} dari {total} tiket selesai
              </p>
            </div>

            {/* Status breakdown */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {ALL_STATUSES.map((status) => {
                const colors = TICKET_STATUS_COLORS[status];
                const count = countByStatus[status];
                return (
                  <div
                    key={status}
                    className={cn("rounded-lg p-3 text-center", colors.bg)}
                  >
                    <p className={cn("text-lg font-bold", colors.text)}>
                      {count}
                    </p>
                    <p className={cn("text-xs font-medium", colors.text)}>
                      {colors.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
