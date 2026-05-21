import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { AuthGuard } from "./AuthGuard";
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
}));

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

describe("AuthGuard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  });

  it("should render children when user is authenticated", () => {
    const user = createMockUser("admin");
    useAuthStore.getState().login(user, "mock-token");

    render(
      <AuthGuard>
        <div>Protected Content</div>
      </AuthGuard>,
    );

    expect(screen.getByText("Protected Content")).toBeInTheDocument();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it("should redirect to /login when user is not authenticated", () => {
    render(
      <AuthGuard>
        <div>Protected Content</div>
      </AuthGuard>,
    );

    expect(screen.queryByText("Protected Content")).not.toBeInTheDocument();
    expect(mockReplace).toHaveBeenCalledWith("/login");
  });

  it("should render nothing when user is not authenticated", () => {
    const { container } = render(
      <AuthGuard>
        <div>Protected Content</div>
      </AuthGuard>,
    );

    expect(container.innerHTML).toBe("");
  });
});
