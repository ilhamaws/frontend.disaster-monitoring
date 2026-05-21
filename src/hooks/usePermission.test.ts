import { describe, it, expect, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { usePermission, usePermissions } from "./usePermission";
import { useAuthStore } from "@/stores/auth-store";
import type { User } from "@/types";
import type { Permission } from "@/types/permissions";

const createMockUser = (
  role: User["role"],
  permissions: Permission[] = [],
): User => ({
  id: "user-1",
  name: "Test User",
  email: "test@example.com",
  password: "hashed",
  role,
  permissions,
  status: "active",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
});

describe("usePermission", () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  });

  it("should return false when no user is authenticated", () => {
    const { result } = renderHook(() => usePermission("canSeeBudget"));
    expect(result.current).toBe(false);
  });

  it("should return true when user has the permission via role defaults", () => {
    const user = createMockUser("admin");
    useAuthStore.getState().login(user, "token");

    const { result } = renderHook(() => usePermission("canSeeBudget"));
    expect(result.current).toBe(true);
  });

  it("should return true when user has the permission via custom permissions", () => {
    const user = createMockUser("field_officer", ["canExportData"]);
    useAuthStore.getState().login(user, "token");

    const { result } = renderHook(() => usePermission("canExportData"));
    expect(result.current).toBe(true);
  });

  it("should return false when user does not have the permission", () => {
    const user = createMockUser("field_officer");
    useAuthStore.getState().login(user, "token");

    const { result } = renderHook(() => usePermission("canDeleteReports"));
    expect(result.current).toBe(false);
  });
});

describe("usePermissions", () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  });

  it("should return true for empty permissions array", () => {
    const user = createMockUser("field_officer");
    useAuthStore.getState().login(user, "token");

    const { result } = renderHook(() => usePermissions([], "all"));
    expect(result.current).toBe(true);
  });

  describe("mode: all", () => {
    it("should return true when user has all permissions", () => {
      const user = createMockUser("superadmin");
      useAuthStore.getState().login(user, "token");

      const { result } = renderHook(() =>
        usePermissions(
          ["canSeeBudget", "canExportData", "canBulkAssign"],
          "all",
        ),
      );
      expect(result.current).toBe(true);
    });

    it("should return false when user is missing at least one permission", () => {
      const user = createMockUser("mandor");
      useAuthStore.getState().login(user, "token");

      const { result } = renderHook(() =>
        usePermissions(["canSeeBudget", "canExportData"], "all"),
      );
      expect(result.current).toBe(false);
    });
  });

  describe("mode: any", () => {
    it("should return true when user has at least one permission", () => {
      const user = createMockUser("mandor");
      useAuthStore.getState().login(user, "token");

      const { result } = renderHook(() =>
        usePermissions(["canSeeBudget", "canDeleteReports"], "any"),
      );
      expect(result.current).toBe(true);
    });

    it("should return false when user has none of the permissions", () => {
      const user = createMockUser("field_officer");
      useAuthStore.getState().login(user, "token");

      const { result } = renderHook(() =>
        usePermissions(["canSeeBudget", "canExportData"], "any"),
      );
      expect(result.current).toBe(false);
    });
  });
});
