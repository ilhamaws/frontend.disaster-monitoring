// === Enums ===

export type UserRole = "superadmin" | "admin" | "mandor" | "field_officer";

export type MasterReportStatus =
  | "draft"
  | "pending_verification"
  | "active"
  | "completed"
  | "closed"
  | "reopened";

export type TicketStatus =
  | "todo"
  | "in_progress"
  | "on_review"
  | "revision"
  | "done";

export type TicketPriority = "low" | "medium" | "high" | "critical";

export type DisasterType =
  | "flood"
  | "earthquake"
  | "landslide"
  | "fire"
  | "tsunami"
  | "volcanic_eruption"
  | "drought"
  | "storm";

export type AuditAction =
  | "create"
  | "update"
  | "delete"
  | "approval"
  | "status_change"
  | "login"
  | "logout";
