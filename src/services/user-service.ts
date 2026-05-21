/**
 * Mock user service.
 * Provides CRUD operations for users with search and filter capabilities.
 */

import type { User } from "@/types";
import type { UserRole } from "@/types/enums";
import type { CreateUserInput } from "@/types/forms";
import { getItem, setItem } from "@/lib/storage";
import { STORAGE_KEYS } from "@/services/init-service";
import { create as createAuditLog } from "@/services/audit-log-service";

function randomDelay(): Promise<void> {
  const delay = Math.floor(Math.random() * 300) + 200;
  return new Promise((resolve) => setTimeout(resolve, delay));
}

/**
 * Get all users with optional search and role filter.
 */
export async function getAll(
  search?: string,
  role?: UserRole,
): Promise<User[]> {
  await randomDelay();

  const users = getItem<User[]>(STORAGE_KEYS.USERS) ?? [];

  let filtered = [...users];

  // Search by name or email (case-insensitive)
  if (search) {
    const term = search.toLowerCase();
    filtered = filtered.filter(
      (u) =>
        u.name.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term),
    );
  }

  // Filter by role
  if (role) {
    filtered = filtered.filter((u) => u.role === role);
  }

  return filtered;
}

/**
 * Get a user by ID.
 * Throws if not found.
 */
export async function getById(id: string): Promise<User> {
  await randomDelay();

  const users = getItem<User[]>(STORAGE_KEYS.USERS) ?? [];
  const user = users.find((u) => u.id === id);

  if (!user) {
    throw new Error(`User with ID "${id}" not found`);
  }

  return user;
}

/**
 * Create a new user.
 * Saves to localStorage and creates an audit log entry.
 */
export async function create(
  input: CreateUserInput,
  createdByUserId: string,
): Promise<User> {
  await randomDelay();

  const users = getItem<User[]>(STORAGE_KEYS.USERS) ?? [];
  const createdByUser = users.find((u) => u.id === createdByUserId);

  // Check for duplicate email
  if (users.some((u) => u.email === input.email)) {
    throw new Error(`A user with email "${input.email}" already exists`);
  }

  const now = new Date().toISOString();
  const newUser: User = {
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: input.name,
    email: input.email,
    password: input.password,
    role: input.role,
    permissions: input.permissions,
    status: input.status,
    createdAt: now,
    updatedAt: now,
  };

  users.push(newUser);
  setItem(STORAGE_KEYS.USERS, users);

  createAuditLog({
    userId: createdByUserId,
    userName: createdByUser?.name ?? "Unknown",
    action: "create",
    entityType: "user",
    entityId: newUser.id,
    entityName: newUser.name,
    details: {
      email: newUser.email,
      role: newUser.role,
    },
  });

  return newUser;
}

/**
 * Update an existing user.
 * Saves to localStorage and creates an audit log entry.
 */
export async function update(
  id: string,
  data: Partial<Omit<User, "id" | "createdAt">>,
  updatedByUserId: string,
): Promise<User> {
  await randomDelay();

  const users = getItem<User[]>(STORAGE_KEYS.USERS) ?? [];
  const index = users.findIndex((u) => u.id === id);

  if (index === -1) {
    throw new Error(`User with ID "${id}" not found`);
  }

  // Check for duplicate email if email is being changed
  if (data.email && data.email !== users[index].email) {
    if (users.some((u) => u.email === data.email && u.id !== id)) {
      throw new Error(`A user with email "${data.email}" already exists`);
    }
  }

  const updatedByUser = users.find((u) => u.id === updatedByUserId);
  const previousValue = { ...users[index] };

  users[index] = {
    ...users[index],
    ...data,
    updatedAt: new Date().toISOString(),
  };

  setItem(STORAGE_KEYS.USERS, users);

  createAuditLog({
    userId: updatedByUserId,
    userName: updatedByUser?.name ?? "Unknown",
    action: "update",
    entityType: "user",
    entityId: users[index].id,
    entityName: users[index].name,
    details: {
      updatedFields: Object.keys(data),
    },
    previousValue: {
      name: previousValue.name,
      role: previousValue.role,
      status: previousValue.status,
    },
    newValue: {
      name: users[index].name,
      role: users[index].role,
      status: users[index].status,
    },
  });

  return users[index];
}

/**
 * Toggle a user's active/inactive status.
 */
export async function toggleStatus(
  id: string,
  updatedByUserId?: string,
): Promise<User> {
  await randomDelay();

  const users = getItem<User[]>(STORAGE_KEYS.USERS) ?? [];
  const index = users.findIndex((u) => u.id === id);

  if (index === -1) {
    throw new Error(`User with ID "${id}" not found`);
  }

  const previousStatus = users[index].status;
  const newStatus = previousStatus === "active" ? "inactive" : "active";

  users[index].status = newStatus;
  users[index].updatedAt = new Date().toISOString();

  setItem(STORAGE_KEYS.USERS, users);

  if (updatedByUserId) {
    const updatedByUser = users.find((u) => u.id === updatedByUserId);
    createAuditLog({
      userId: updatedByUserId,
      userName: updatedByUser?.name ?? "Unknown",
      action: "update",
      entityType: "user",
      entityId: users[index].id,
      entityName: users[index].name,
      details: {
        field: "status",
        fromStatus: previousStatus,
        toStatus: newStatus,
      },
      previousValue: { status: previousStatus },
      newValue: { status: newStatus },
    });
  }

  return users[index];
}
