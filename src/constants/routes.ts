import type { UserRole } from "@/types";

/**
 * Application route path constants.
 */
export const ROUTES = {
  LOGIN: "/login",
  DASHBOARD: "/dashboard",
  DASHBOARD_PROVINCE: "/dashboard/province",
  REPORTS: "/reports",
  REPORTS_CREATE: "/reports/create",
  REPORT_DETAIL: "/reports", // append /[id]
  TICKET_DETAIL: "/tickets", // append /[id]
  TICKET_PROGRESS: "/tickets", // append /[id]/progress
  USERS: "/users",
  AUDIT_LOG: "/audit-log",
} as const;

/**
 * Route access matrix.
 * Maps route patterns to the roles that have access.
 */
export const ROUTE_ACCESS: Record<string, UserRole[]> = {
  "/dashboard": ["superadmin", "admin", "mandor", "field_officer"],
  "/dashboard/province/[id]": ["superadmin", "admin", "mandor"],
  "/reports": ["superadmin", "admin", "mandor", "field_officer"],
  "/reports/create": ["superadmin", "mandor", "field_officer"],
  "/reports/[id]": ["superadmin", "admin", "mandor", "field_officer"],
  "/tickets/[id]": ["superadmin", "admin", "mandor", "field_officer"],
  "/tickets/[id]/progress": ["field_officer"],
  "/users": ["superadmin"],
  "/audit-log": ["superadmin", "admin"],
};

/**
 * Default landing page per role after login.
 */
export const DEFAULT_ROUTE_BY_ROLE: Record<UserRole, string> = {
  superadmin: "/dashboard",
  admin: "/dashboard",
  mandor: "/dashboard",
  field_officer: "/dashboard",
};
