import type { MasterReportStatus, TicketStatus } from "@/types";

/**
 * Valid Master Report status transitions.
 * Maps each status to the list of statuses it can transition to.
 */
export const REPORT_TRANSITIONS: Record<
  MasterReportStatus,
  MasterReportStatus[]
> = {
  draft: ["pending_verification"],
  pending_verification: ["active"],
  active: ["completed"],
  completed: ["closed"],
  closed: ["reopened"],
  reopened: ["active"],
};

/**
 * Valid Ticket status transitions.
 * Maps each status to the list of statuses it can transition to.
 */
export const TICKET_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  todo: ["in_progress"],
  in_progress: ["on_review"],
  on_review: ["done", "revision"],
  revision: ["on_review"],
  done: [],
};
