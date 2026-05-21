/**
 * Mock authentication service.
 * Wraps the mock user authentication with async delay simulation.
 */

import type { User } from "@/types";
import { authenticateUser, generateMockToken } from "@/mocks/users";

function randomDelay(): Promise<void> {
  const delay = Math.floor(Math.random() * 300) + 200;
  return new Promise((resolve) => setTimeout(resolve, delay));
}

export interface AuthResponse {
  user: User;
  token: string;
}

/**
 * Authenticate a user with email, password, and role.
 * Returns user and mock JWT token on success, throws on failure.
 */
export async function login(
  email: string,
  password: string,
  role: string,
): Promise<AuthResponse> {
  await randomDelay();

  const user = authenticateUser(email, password, role);
  if (!user) {
    throw new Error(
      "Invalid credentials. Please check your email, password, and role.",
    );
  }

  const token = generateMockToken(user);
  return { user, token };
}

/**
 * Decode a mock JWT token and return the associated user.
 * Throws if token is invalid or expired.
 */
export async function getMe(token: string): Promise<User> {
  await randomDelay();

  try {
    const parts = token.split(".");
    if (parts.length !== 2 || parts[0] !== "mock-jwt") {
      throw new Error("Invalid token format");
    }

    const payload = JSON.parse(atob(parts[1])) as {
      sub: string;
      email: string;
      role: string;
      exp: number;
    };

    if (payload.exp < Date.now()) {
      throw new Error("Token expired");
    }

    const { getItem } = await import("@/lib/storage");
    const { STORAGE_KEYS } = await import("@/services/init-service");
    const users = getItem<User[]>(STORAGE_KEYS.USERS);

    const user = users?.find((u) => u.id === payload.sub);
    if (!user) {
      throw new Error("User not found");
    }

    return user;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Invalid token");
  }
}
