/**
 * Mock audit log service.
 * Provides paginated audit log access and auto-creates entries on mutations.
 */

import type { AuditLogEntry, PaginatedResult } from "@/types";
import type { AuditAction } from "@/types/enums";
import { getItem, setItem } from "@/lib/storage";
import { STORAGE_KEYS } from "@/services/init-service";

function randomDelay(): Promise<void> {
  const delay = Math.floor(Math.random() * 300) + 200;
  return new Promise((resolve) => setTimeout(resolve, delay));
}

export interface AuditLogFilters {
  entityType?: AuditLogEntry["entityType"];
  userId?: string;
  action?: AuditAction;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
}

/**
 * Get paginated audit log entries with optional filters.
 */
export async function getAll(
  filters?: AuditLogFilters,
): Promise<PaginatedResult<AuditLogEntry>> {
  await randomDelay();

  const logs = getItem<AuditLogEntry[]>(STORAGE_KEYS.AUDIT_LOGS) ?? [];

  let filtered = [...logs];

  if (filters?.entityType) {
    filtered = filtered.filter((log) => log.entityType === filters.entityType);
  }

  if (filters?.userId) {
    filtered = filtered.filter((log) => log.userId === filters.userId);
  }

  if (filters?.action) {
    filtered = filtered.filter((log) => log.action === filters.action);
  }

  if (filters?.dateFrom) {
    const from = new Date(filters.dateFrom).getTime();
    filtered = filtered.filter(
      (log) => new Date(log.timestamp).getTime() >= from,
    );
  }

  if (filters?.dateTo) {
    const to = new Date(filters.dateTo).getTime();
    filtered = filtered.filter(
      (log) => new Date(log.timestamp).getTime() <= to,
    );
  }

  // Sort by timestamp descending (most recent first)
  filtered.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );

  const page = filters?.page ?? 1;
  const pageSize = filters?.pageSize ?? 20;
  const total = filtered.length;
  const totalPages = Math.ceil(total / pageSize);
  const start = (page - 1) * pageSize;
  const data = filtered.slice(start, start + pageSize);

  return {
    data,
    total,
    page,
    pageSize,
    totalPages,
  };
}

/**
 * Create a new audit log entry.
 * Called internally by other services on mutations.
 */
export function create(entry: Omit<AuditLogEntry, "id" | "timestamp">): void {
  const logs = getItem<AuditLogEntry[]>(STORAGE_KEYS.AUDIT_LOGS) ?? [];

  const newEntry: AuditLogEntry = {
    ...entry,
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
  };

  logs.unshift(newEntry);
  setItem(STORAGE_KEYS.AUDIT_LOGS, logs);
}
