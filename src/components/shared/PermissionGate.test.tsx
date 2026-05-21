import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { PermissionGate } from "./PermissionGate";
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

describe("PermissionGate", () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  });

  it("should render children when neither roles nor permissions are provided", () => {
    render(
      <PermissionGate>
        <div>Protected Content</div>
      </PermissionGate>,
    );
    expect(screen.getByText("Protected Content")).toBeInTheDocument();
  });

  it("should render fallback when user is not authenticated and roles are required", () => {
    render(
      <PermissionGate roles={["admin"]} fallback={<div>Access Denied</div>}>
        <div>Protected Content</div>
      </PermissionGate>,
    );
    expect(screen.queryByText("Protected Content")).not.toBeInTheDocument();
    expect(screen.getByText("Access Denied")).toBeInTheDocument();
  });

  it("should render nothing when user is not authenticated and no fallback", () => {
    const { container } = render(
      <PermissionGate roles={["admin"]}>
        <div>Protected Content</div>
      </PermissionGate>,
    );
    expect(screen.queryByText("Protected Content")).not.toBeInTheDocument();
    expect(container.innerHTML).toBe("");
  });

  describe("role checks", () => {
    it("should render children when user role matches", () => {
      const user = createMockUser("admin");
      useAuthStore.getState().login(user, "token");

      render(
        <PermissionGate roles={["admin", "superadmin"]}>
          <div>Admin Content</div>
        </PermissionGate>,
      );
      expect(screen.getByText("Admin Content")).toBeInTheDocument();
    });

    it("should render fallback when user role does not match", () => {
      const user = createMockUser("field_officer");
      useAuthStore.getState().login(user, "token");

      render(
        <PermissionGate
          roles={["admin", "superadmin"]}
          fallback={<div>No Access</div>}
        >
          <div>Admin Content</div>
        </PermissionGate>,
      );
      expect(screen.queryByText("Admin Content")).not.toBeInTheDocument();
      expect(screen.getByText("No Access")).toBeInTheDocument();
    });
  });

  describe("permission checks", () => {
    it("should render children when user has all required permissions (mode: all)", () => {
      const user = createMockUser("superadmin");
      useAuthStore.getState().login(user, "token");

      render(
        <PermissionGate
          permissions={["canSeeBudget", "canExportData"]}
          mode="all"
        >
          <div>Budget Data</div>
        </PermissionGate>,
      );
      expect(screen.getByText("Budget Data")).toBeInTheDocument();
    });

    it("should render fallback when user is missing a permission (mode: all)", () => {
      const user = createMockUser("mandor");
      useAuthStore.getState().login(user, "token");

      render(
        <PermissionGate
          permissions={["canSeeBudget", "canExportData"]}
          mode="all"
          fallback={<div>No Access</div>}
        >
          <div>Budget Data</div>
        </PermissionGate>,
      );
      expect(screen.queryByText("Budget Data")).not.toBeInTheDocument();
      expect(screen.getByText("No Access")).toBeInTheDocument();
    });

    it("should render children when user has at least one permission (mode: any)", () => {
      const user = createMockUser("mandor");
      useAuthStore.getState().login(user, "token");

      render(
        <PermissionGate
          permissions={["canSeeBudget", "canExportData"]}
          mode="any"
        >
          <div>Some Data</div>
        </PermissionGate>,
      );
      expect(screen.getByText("Some Data")).toBeInTheDocument();
    });

    it("should render fallback when user has none of the permissions (mode: any)", () => {
      const user = createMockUser("field_officer");
      useAuthStore.getState().login(user, "token");

      render(
        <PermissionGate
          permissions={["canSeeBudget", "canExportData"]}
          mode="any"
          fallback={<div>No Access</div>}
        >
          <div>Some Data</div>
        </PermissionGate>,
      );
      expect(screen.queryByText("Some Data")).not.toBeInTheDocument();
      expect(screen.getByText("No Access")).toBeInTheDocument();
    });

    it('should default to mode "all" when mode is not specified', () => {
      const user = createMockUser("mandor");
      useAuthStore.getState().login(user, "token");

      render(
        <PermissionGate
          permissions={["canSeeBudget", "canExportData"]}
          fallback={<div>No Access</div>}
        >
          <div>Budget Data</div>
        </PermissionGate>,
      );
      // mandor has canSeeBudget but not canExportData, so 'all' mode should deny
      expect(screen.queryByText("Budget Data")).not.toBeInTheDocument();
      expect(screen.getByText("No Access")).toBeInTheDocument();
    });
  });

  describe("combined role + permission checks", () => {
    it("should render children when both role and permissions pass", () => {
      const user = createMockUser("admin");
      useAuthStore.getState().login(user, "token");

      render(
        <PermissionGate
          roles={["admin", "superadmin"]}
          permissions={["canSeeBudget"]}
        >
          <div>Admin Budget</div>
        </PermissionGate>,
      );
      expect(screen.getByText("Admin Budget")).toBeInTheDocument();
    });

    it("should render fallback when role passes but permissions fail", () => {
      const user = createMockUser("mandor");
      useAuthStore.getState().login(user, "token");

      render(
        <PermissionGate
          roles={["mandor"]}
          permissions={["canExportData"]}
          fallback={<div>No Access</div>}
        >
          <div>Export Section</div>
        </PermissionGate>,
      );
      // mandor role passes, but mandor doesn't have canExportData
      expect(screen.queryByText("Export Section")).not.toBeInTheDocument();
      expect(screen.getByText("No Access")).toBeInTheDocument();
    });

    it("should render fallback when permissions pass but role fails", () => {
      const user = createMockUser("admin");
      useAuthStore.getState().login(user, "token");

      render(
        <PermissionGate
          roles={["superadmin"]}
          permissions={["canSeeBudget"]}
          fallback={<div>No Access</div>}
        >
          <div>Superadmin Only</div>
        </PermissionGate>,
      );
      // admin has canSeeBudget but role is not superadmin
      expect(screen.queryByText("Superadmin Only")).not.toBeInTheDocument();
      expect(screen.getByText("No Access")).toBeInTheDocument();
    });
  });
});
