"use client";

import type { ReactNode } from "react";
import { useAuthStore } from "@/stores/auth-store";
import type { Permission } from "@/types/permissions";
import type { UserRole } from "@/types/enums";

interface PermissionGateProps {
  /** Optional role check — current user's role must be in this array */
  roles?: UserRole[];
  /** Optional permission check — user must have these permissions */
  permissions?: Permission[];
  /** How to combine permission checks: 'all' (default) or 'any' */
  mode?: "all" | "any";
  /** Content to render when authorized */
  children: ReactNode;
  /** Optional content to render when unauthorized */
  fallback?: ReactNode;
}

/**
 * PermissionGate conditionally renders children based on role and/or permission checks.
 *
 * - If `roles` provided: current user's role must be in the roles array
 * - If `permissions` provided: user must have the permissions (based on mode)
 * - If both provided: BOTH role AND permission checks must pass
 * - If neither provided: always render children
 */
export function PermissionGate({
  roles,
  permissions,
  mode = "all",
  children,
  fallback = null,
}: PermissionGateProps) {
  const user = useAuthStore((state) => state.user);
  const hasAllPermissions = useAuthStore((state) => state.hasAllPermissions);
  const hasAnyPermission = useAuthStore((state) => state.hasAnyPermission);

  // If neither roles nor permissions provided, always render children
  if (!roles && !permissions) {
    return <>{children}</>;
  }

  // If no user is authenticated, deny access
  if (!user) {
    return <>{fallback}</>;
  }

  // Check role if provided
  let roleCheckPassed = true;
  if (roles && roles.length > 0) {
    roleCheckPassed = roles.includes(user.role);
  }

  // Check permissions if provided
  let permissionCheckPassed = true;
  if (permissions && permissions.length > 0) {
    if (mode === "all") {
      permissionCheckPassed = hasAllPermissions(permissions);
    } else {
      permissionCheckPassed = hasAnyPermission(permissions);
    }
  }

  // Both checks must pass (if both are provided)
  if (roleCheckPassed && permissionCheckPassed) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
}
