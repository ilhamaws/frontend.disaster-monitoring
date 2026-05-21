import { describe, it, expect, beforeEach } from "vitest";
import { useAuthStore } from "./auth-store";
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

describe("useAuthStore", () => {
  beforeEach(() => {
    // Reset store state before each test
    useAuthStore.setState({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  });

  describe("login", () => {
    it("should set user, token, and isAuthenticated on login", () => {
      const user = createMockUser("admin");
      useAuthStore.getState().login(user, "mock-token-123");

      const state = useAuthStore.getState();
      expect(state.user).toEqual(user);
      expect(state.token).toBe("mock-token-123");
      expect(state.isAuthenticated).toBe(true);
    });
  });

  describe("logout", () => {
    it("should clear user, token, and set isAuthenticated to false", () => {
      const user = createMockUser("admin");
      useAuthStore.getState().login(user, "mock-token-123");
      useAuthStore.getState().logout();

      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.token).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe("getCurrentUser", () => {
    it("should return null when not authenticated", () => {
      expect(useAuthStore.getState().getCurrentUser()).toBeNull();
    });

    it("should return the user when authenticated", () => {
      const user = createMockUser("mandor");
      useAuthStore.getState().login(user, "token");
      expect(useAuthStore.getState().getCurrentUser()).toEqual(user);
    });
  });

  describe("getEffectivePermissions", () => {
    it("should return empty array when user is null", () => {
      expect(useAuthStore.getState().getEffectivePermissions()).toEqual([]);
    });

    it("should return role default permissions for user with no custom permissions", () => {
      const user = createMockUser("admin");
      useAuthStore.getState().login(user, "token");

      const permissions = useAuthStore.getState().getEffectivePermissions();
      expect(permissions).toContain("canSeeBudget");
      expect(permissions).toContain("canExportData");
      expect(permissions).toContain("canManageAllProvinces");
      expect(permissions).toContain("canViewSensitiveData");
      expect(permissions).toContain("canViewAnalytics");
      expect(permissions).toHaveLength(5);
    });

    it("should merge role defaults with custom permissions (union, no duplicates)", () => {
      const user = createMockUser("mandor", [
        "canSeeBudget", // already in mandor defaults
        "canExportData", // not in mandor defaults
      ]);
      useAuthStore.getState().login(user, "token");

      const permissions = useAuthStore.getState().getEffectivePermissions();
      expect(permissions).toContain("canSeeBudget");
      expect(permissions).toContain("canBulkAssign");
      expect(permissions).toContain("canExportData");
      // No duplicates
      const uniquePermissions = new Set(permissions);
      expect(uniquePermissions.size).toBe(permissions.length);
    });

    it("should return empty array for field_officer with no custom permissions", () => {
      const user = createMockUser("field_officer");
      useAuthStore.getState().login(user, "token");

      expect(useAuthStore.getState().getEffectivePermissions()).toEqual([]);
    });

    it("should return custom permissions for field_officer with custom permissions", () => {
      const user = createMockUser("field_officer", ["canOverrideGPS"]);
      useAuthStore.getState().login(user, "token");

      const permissions = useAuthStore.getState().getEffectivePermissions();
      expect(permissions).toEqual(["canOverrideGPS"]);
    });
  });

  describe("hasPermission", () => {
    it("should return false when user is null", () => {
      expect(useAuthStore.getState().hasPermission("canSeeBudget")).toBe(false);
    });

    it("should return true for a permission in role defaults", () => {
      const user = createMockUser("admin");
      useAuthStore.getState().login(user, "token");
      expect(useAuthStore.getState().hasPermission("canSeeBudget")).toBe(true);
    });

    it("should return false for a permission not in effective set", () => {
      const user = createMockUser("mandor");
      useAuthStore.getState().login(user, "token");
      expect(useAuthStore.getState().hasPermission("canDeleteReports")).toBe(
        false,
      );
    });

    it("should return true for a custom permission", () => {
      const user = createMockUser("field_officer", ["canExportData"]);
      useAuthStore.getState().login(user, "token");
      expect(useAuthStore.getState().hasPermission("canExportData")).toBe(true);
    });
  });

  describe("hasAllPermissions", () => {
    it("should return false when user is null", () => {
      expect(
        useAuthStore
          .getState()
          .hasAllPermissions(["canSeeBudget", "canExportData"]),
      ).toBe(false);
    });

    it("should return true when user has all requested permissions", () => {
      const user = createMockUser("superadmin");
      useAuthStore.getState().login(user, "token");
      expect(
        useAuthStore
          .getState()
          .hasAllPermissions([
            "canSeeBudget",
            "canExportData",
            "canBulkAssign",
          ]),
      ).toBe(true);
    });

    it("should return false when user is missing at least one permission", () => {
      const user = createMockUser("mandor");
      useAuthStore.getState().login(user, "token");
      expect(
        useAuthStore
          .getState()
          .hasAllPermissions(["canSeeBudget", "canExportData"]),
      ).toBe(false);
    });

    it("should return true for empty permissions array", () => {
      const user = createMockUser("field_officer");
      useAuthStore.getState().login(user, "token");
      expect(useAuthStore.getState().hasAllPermissions([])).toBe(true);
    });
  });

  describe("hasAnyPermission", () => {
    it("should return false when user is null", () => {
      expect(
        useAuthStore
          .getState()
          .hasAnyPermission(["canSeeBudget", "canExportData"]),
      ).toBe(false);
    });

    it("should return true when user has at least one requested permission", () => {
      const user = createMockUser("mandor");
      useAuthStore.getState().login(user, "token");
      expect(
        useAuthStore
          .getState()
          .hasAnyPermission(["canSeeBudget", "canDeleteReports"]),
      ).toBe(true);
    });

    it("should return false when user has none of the requested permissions", () => {
      const user = createMockUser("field_officer");
      useAuthStore.getState().login(user, "token");
      expect(
        useAuthStore
          .getState()
          .hasAnyPermission(["canSeeBudget", "canExportData"]),
      ).toBe(false);
    });

    it("should return false for empty permissions array", () => {
      const user = createMockUser("field_officer");
      useAuthStore.getState().login(user, "token");
      expect(useAuthStore.getState().hasAnyPermission([])).toBe(false);
    });
  });
});
