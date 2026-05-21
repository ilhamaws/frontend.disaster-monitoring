"use client";

import { useAuthStore } from "@/stores/auth-store";
import type { Permission } from "@/types/permissions";

/**
 * Hook to check if the current user has a specific permission.
 * Returns true if the user has the permission, false otherwise.
 */
export function usePermission(permission: Permission): boolean {
  const hasPermission = useAuthStore((state) => state.hasPermission);
  return hasPermission(permission);
}

/**
 * Hook to check if the current user has multiple permissions.
 * @param permissions - Array of permissions to check
 * @param mode - 'all' requires all permissions, 'any' requires at least one
 * Returns true if the permission check passes based on the mode.
 */
export function usePermissions(
  permissions: Permission[],
  mode: "all" | "any" = "all",
): boolean {
  const hasAllPermissions = useAuthStore((state) => state.hasAllPermissions);
  const hasAnyPermission = useAuthStore((state) => state.hasAnyPermission);

  if (permissions.length === 0) return true;

  if (mode === "all") {
    return hasAllPermissions(permissions);
  }

  return hasAnyPermission(permissions);
}
