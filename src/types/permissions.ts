import type { UserRole } from "./enums";

/**
 * Custom Permission System
 *
 * Beyond role-based access, users can have granular custom permissions
 * that are dynamically assignable. This enables fine-grained access control
 * that can be managed from the backend in the future.
 *
 * Architecture:
 * - Each user has a `role` (coarse access) AND a `permissions` array (fine-grained)
 * - Default permissions are derived from role but can be overridden per user
 * - UI components use `hasPermission('canSeeBudget')` checks
 * - PermissionGate component supports both role AND permission checks
 */
export type Permission =
  | "canSeeBudget"
  | "canExportData"
  | "canManageAllProvinces"
  | "canViewSensitiveData"
  | "canBulkAssign"
  | "canDeleteReports"
  | "canOverrideGPS"
  | "canEditClosedReports"
  | "canManagePermissions"
  | "canViewAnalytics";

// Default permissions per role (can be overridden per user)
export const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  superadmin: [
    "canSeeBudget",
    "canExportData",
    "canManageAllProvinces",
    "canViewSensitiveData",
    "canBulkAssign",
    "canDeleteReports",
    "canOverrideGPS",
    "canEditClosedReports",
    "canManagePermissions",
    "canViewAnalytics",
  ],
  admin: [
    "canSeeBudget",
    "canExportData",
    "canManageAllProvinces",
    "canViewSensitiveData",
    "canViewAnalytics",
  ],
  mandor: ["canSeeBudget", "canBulkAssign"],
  field_officer: [],
};
