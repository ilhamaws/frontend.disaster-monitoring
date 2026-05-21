"use client";

import { REPORT_STATUS_COLORS, TICKET_STATUS_COLORS } from "@/constants/ui";
import type { MasterReportStatus, TicketStatus } from "@/types";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: MasterReportStatus | TicketStatus;
  variant: "report" | "ticket";
  className?: string;
}

export function StatusBadge({ status, variant, className }: StatusBadgeProps) {
  const colors =
    variant === "report"
      ? REPORT_STATUS_COLORS[status as MasterReportStatus]
      : TICKET_STATUS_COLORS[status as TicketStatus];

  if (!colors) return null;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        colors.bg,
        colors.text,
        className,
      )}
    >
      {colors.label}
    </span>
  );
}
