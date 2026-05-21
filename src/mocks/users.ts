import type { User } from "@/types";

/**
 * Predefined mock users with credentials for each role.
 * Used for mock authentication in the login flow.
 */
export const MOCK_USERS: User[] = [
  {
    id: "user-superadmin-001",
    name: "Super Admin BNPB",
    email: "superadmin@bnpb.go.id",
    password: "password123",
    role: "superadmin",
    permissions: [],
    status: "active",
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z",
  },
  {
    id: "user-admin-001",
    name: "Admin Pusat",
    email: "admin@bnpb.go.id",
    password: "password123",
    role: "admin",
    permissions: [],
    status: "active",
    createdAt: "2024-01-15T00:00:00.000Z",
    updatedAt: "2024-01-15T00:00:00.000Z",
  },
  {
    id: "user-mandor-001",
    name: "Mandor Lapangan",
    email: "mandor@bnpb.go.id",
    password: "password123",
    role: "mandor",
    permissions: [],
    status: "active",
    createdAt: "2024-02-01T00:00:00.000Z",
    updatedAt: "2024-02-01T00:00:00.000Z",
  },
  {
    id: "user-officer-001",
    name: "Petugas Lapangan",
    email: "officer@bnpb.go.id",
    password: "password123",
    role: "field_officer",
    permissions: [],
    status: "active",
    createdAt: "2024-02-15T00:00:00.000Z",
    updatedAt: "2024-02-15T00:00:00.000Z",
  },
  {
    id: "user-officer-002",
    name: "Budi Santoso",
    email: "budi@bnpb.go.id",
    password: "password123",
    role: "field_officer",
    permissions: [],
    status: "active",
    createdAt: "2024-03-01T00:00:00.000Z",
    updatedAt: "2024-03-01T00:00:00.000Z",
  },
];

/**
 * Authenticate a user by email, password, and role.
 * Returns the user if credentials match, null otherwise.
 */
export function authenticateUser(
  email: string,
  password: string,
  role: string,
): User | null {
  const user = MOCK_USERS.find(
    (u) =>
      u.email === email &&
      u.password === password &&
      u.role === role &&
      u.status === "active",
  );
  return user ?? null;
}

/**
 * Generate a mock JWT token for a user.
 */
export function generateMockToken(user: User): string {
  const payload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    iat: Date.now(),
    exp: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
  };
  return `mock-jwt.${btoa(JSON.stringify(payload))}`;
}
