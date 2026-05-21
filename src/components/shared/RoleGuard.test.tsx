import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { RoleGuard } from "./RoleGuard";
import { useAuthStore } from "@/stores/auth-store";
import type { User } from "@/types";

// Mock next/navigation
const mockReplace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: mockReplace,
    push: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => mockPathname,
}));

// Mock sonner
const mockToastWarning = vi.fn();
vi.mock("sonner", () => ({
  toast: {
    warning: (...args: unknown[]) => mockToastWarning(...args),
  },
}));

let mockPathname = "/dashboard";

const createMockUser = (role: User["role"]): User => ({
  id: "user-1",
  name: "Test User",
  email: "test@example.com",
  password: "hashed",
  role,
  permissions: [],
  status: "active",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
});

describe("RoleGuard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPathname = "/dashboard";
    useAuthStore.setState({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  });

  it("should render children when user has access to the route", () => {
    const user = createMockUser("admin");
    useAuthStore.getState().login(user, "mock-token");
    mockPathname = "/dashboard";

    render(
      <RoleGuard>
        <div>Dashboard Content</div>
      </RoleGuard>,
    );

    expect(screen.getByText("Dashboard Content")).toBeInTheDocument();
    expect(mockReplace).not.toHaveBeenCalled();
    expect(mockToastWarning).not.toHaveBeenCalled();
  });

  it("should redirect and show toast when user does not have access", () => {
    const user = createMockUser("field_officer");
    useAuthStore.getState().login(user, "mock-token");
    mockPathname = "/dashboard";

    render(
      <RoleGuard>
        <div>Dashboard Content</div>
      </RoleGuard>,
    );

    expect(screen.queryByText("Dashboard Content")).not.toBeInTheDocument();
    expect(mockReplace).toHaveBeenCalledWith("/reports");
    expect(mockToastWarning).toHaveBeenCalledWith(
      "Anda tidak memiliki akses ke halaman tersebut.",
    );
  });

  it("should render children when route is not in access matrix", () => {
    const user = createMockUser("field_officer");
    useAuthStore.getState().login(user, "mock-token");
    mockPathname = "/some-unknown-route";

    render(
      <RoleGuard>
        <div>Unknown Route Content</div>
      </RoleGuard>,
    );

    expect(screen.getByText("Unknown Route Content")).toBeInTheDocument();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it("should normalize dynamic route segments for matching", () => {
    const user = createMockUser("admin");
    useAuthStore.getState().login(user, "mock-token");
    mockPathname = "/reports/abc123";

    render(
      <RoleGuard>
        <div>Report Detail</div>
      </RoleGuard>,
    );

    expect(screen.getByText("Report Detail")).toBeInTheDocument();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it("should deny access to /users for non-superadmin", () => {
    const user = createMockUser("admin");
    useAuthStore.getState().login(user, "mock-token");
    mockPathname = "/users";

    render(
      <RoleGuard>
        <div>Users Page</div>
      </RoleGuard>,
    );

    expect(screen.queryByText("Users Page")).not.toBeInTheDocument();
    expect(mockReplace).toHaveBeenCalledWith("/dashboard");
    expect(mockToastWarning).toHaveBeenCalled();
  });

  it("should allow superadmin access to /users", () => {
    const user = createMockUser("superadmin");
    useAuthStore.getState().login(user, "mock-token");
    mockPathname = "/users";

    render(
      <RoleGuard>
        <div>Users Page</div>
      </RoleGuard>,
    );

    expect(screen.getByText("Users Page")).toBeInTheDocument();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it("should render children when no user is present (let AuthGuard handle)", () => {
    mockPathname = "/dashboard";

    render(
      <RoleGuard>
        <div>Content</div>
      </RoleGuard>,
    );

    expect(screen.getByText("Content")).toBeInTheDocument();
  });

  it("should handle ticket progress route for field_officer", () => {
    const user = createMockUser("field_officer");
    useAuthStore.getState().login(user, "mock-token");
    mockPathname = "/tickets/ticket-123/progress";

    render(
      <RoleGuard>
        <div>Progress Upload</div>
      </RoleGuard>,
    );

    expect(screen.getByText("Progress Upload")).toBeInTheDocument();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it("should deny ticket progress route for non-field_officer", () => {
    const user = createMockUser("admin");
    useAuthStore.getState().login(user, "mock-token");
    mockPathname = "/tickets/ticket-123/progress";

    render(
      <RoleGuard>
        <div>Progress Upload</div>
      </RoleGuard>,
    );

    expect(screen.queryByText("Progress Upload")).not.toBeInTheDocument();
    expect(mockReplace).toHaveBeenCalledWith("/dashboard");
  });
});
