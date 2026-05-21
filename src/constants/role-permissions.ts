import type { UserRole } from "@/types";

/**
 * Role permissions for Master Report status transitions.
 * Key format: "fromStatus->toStatus"
 * Value: array of roles allowed to perform the transition.
 */
export const REPORT_TRANSITION_ROLES: Record<string, UserRole[]> = {
  "draft->pending_verification": ["mandor", "field_officer"],
  "pending_verification->active": ["mandor"],
  "active->completed": ["mandor"],
  "completed->closed": ["mandor"],
  "closed->reopened": ["admin"],
  "reopened->active": ["mandor"],
};

/**
 * Role permissions for Ticket status transitions.
 * Key format: "fromStatus->toStatus"
 * Value: array of roles allowed to perform the transition.
 */
export const TICKET_TRANSITION_ROLES: Record<string, UserRole[]> = {
  "todo->in_progress": ["field_officer"],
  "in_progress->on_review": ["field_officer"],
  "on_review->done": ["mandor"],
  "on_review->revision": ["mandor"],
  "revision->on_review": ["field_officer"],
};
