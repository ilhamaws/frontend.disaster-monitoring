"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { REPORT_STATUS_COLORS } from "@/constants/ui";
import type { MasterReportStatus } from "@/types/enums";
import { cn } from "@/lib/utils";

const STATUS_ORDER: MasterReportStatus[] = [
  "draft",
  "pending_verification",
  "active",
  "completed",
  "closed",
];

interface StatusTimelineProps {
  currentStatus: MasterReportStatus;
}

export function StatusTimeline({ currentStatus }: StatusTimelineProps) {
  // Determine which statuses have been "passed"
  const currentIndex = STATUS_ORDER.indexOf(currentStatus);
  // Handle reopened status specially
  const isReopened = currentStatus === "reopened";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Alur Status Laporan</CardTitle>
        <p className="text-xs text-muted-foreground">
          Menunjukkan tahapan status yang telah dan akan dilalui oleh laporan
          ini
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-0">
          {STATUS_ORDER.map((status, index) => {
            const colors = REPORT_STATUS_COLORS[status];
            const isPast = index < currentIndex;
            const isCurrent = index === currentIndex;
            const isFuture = index > currentIndex;

            return (
              <div key={status} className="flex gap-3 relative">
                {/* Dot and line */}
                <div className="flex flex-col items-center">
                  <div
                    className={cn(
                      "h-3 w-3 rounded-full shrink-0 ring-2 ring-background",
                      isCurrent && "ring-4 ring-blue-100",
                      isPast && "bg-green-500",
                      isCurrent && "bg-blue-500",
                      isFuture && "bg-gray-200",
                    )}
                  />
                  {index < STATUS_ORDER.length - 1 && (
                    <div
                      className={cn(
                        "w-0.5 flex-1 min-h-[32px]",
                        isPast ? "bg-green-300" : "bg-gray-200",
                      )}
                    />
                  )}
                </div>

                {/* Content */}
                <div className="pb-6 -mt-0.5">
                  <p
                    className={cn(
                      "text-sm font-medium",
                      isCurrent && "text-blue-700",
                      isPast && "text-green-700",
                      isFuture && "text-muted-foreground",
                    )}
                  >
                    {colors.label}
                  </p>
                  {isCurrent && (
                    <p className="text-xs text-blue-500 mt-0.5">
                      Status saat ini
                    </p>
                  )}
                  {isPast && (
                    <p className="text-xs text-green-500 mt-0.5">Selesai</p>
                  )}
                </div>
              </div>
            );
          })}

          {/* Show reopened status if applicable */}
          {isReopened && (
            <div className="flex gap-3 relative">
              <div className="flex flex-col items-center">
                <div className="h-3 w-3 rounded-full shrink-0 ring-4 ring-orange-100 bg-orange-500" />
              </div>
              <div className="pb-2 -mt-0.5">
                <p className="text-sm font-medium text-orange-700">
                  {REPORT_STATUS_COLORS.reopened.label}
                </p>
                <p className="text-xs text-orange-500 mt-0.5">
                  Status saat ini
                </p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
