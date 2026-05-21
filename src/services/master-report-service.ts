/**
 * Mock master report service.
 * Provides CRUD operations with filters, pagination, sorting, and province queries.
 */

import type {
  MasterReport,
  PaginatedResult,
  ReportFilters,
  User,
} from "@/types";
import type { MasterReportStatus } from "@/types/enums";
import type { CreateMasterReportInput } from "@/types/forms";
import { getItem, setItem } from "@/lib/storage";
import { STORAGE_KEYS } from "@/services/init-service";
import { REPORT_TRANSITIONS } from "@/constants/status-transitions";
import { create as createAuditLog } from "@/services/audit-log-service";

function randomDelay(): Promise<void> {
  const delay = Math.floor(Math.random() * 300) + 200;
  return new Promise((resolve) => setTimeout(resolve, delay));
}

/**
 * Get all master reports with optional filters, pagination, and sorting.
 */
export async function getAll(
  filters?: ReportFilters,
): Promise<PaginatedResult<MasterReport>> {
  await randomDelay();

  const reports = getItem<MasterReport[]>(STORAGE_KEYS.MASTER_REPORTS) ?? [];

  let filtered = [...reports];

  // Search: match against title, province, city, and report ID (case-insensitive)
  if (filters?.search) {
    const term = filters.search.toLowerCase();
    filtered = filtered.filter(
      (r) =>
        r.id.toLowerCase().includes(term) ||
        r.title.toLowerCase().includes(term) ||
        r.province.toLowerCase().includes(term) ||
        r.city.toLowerCase().includes(term),
    );
  }

  // Filter by province
  if (filters?.province) {
    filtered = filtered.filter(
      (r) =>
        r.provinceId === filters.province || r.province === filters.province,
    );
  }

  // Filter by city
  if (filters?.city) {
    filtered = filtered.filter((r) => r.city === filters.city);
  }

  // Filter by disaster type
  if (filters?.disasterType) {
    filtered = filtered.filter((r) => r.disasterType === filters.disasterType);
  }

  // Filter by status
  if (filters?.status) {
    filtered = filtered.filter((r) => r.status === filters.status);
  }

  // Filter by priority (not directly on report, skip if not applicable)
  // Priority is on tickets, not reports — but the filter interface includes it
  // We'll skip this filter for reports

  // Filter by date range
  if (filters?.dateFrom) {
    const from = new Date(filters.dateFrom).getTime();
    filtered = filtered.filter((r) => new Date(r.createdAt).getTime() >= from);
  }

  if (filters?.dateTo) {
    const to = new Date(filters.dateTo).getTime();
    filtered = filtered.filter((r) => new Date(r.createdAt).getTime() <= to);
  }

  // Sorting
  const sortBy = filters?.sortBy ?? "createdAt";
  const sortOrder = filters?.sortOrder ?? "desc";

  filtered.sort((a, b) => {
    const aVal = a[sortBy as keyof MasterReport];
    const bVal = b[sortBy as keyof MasterReport];

    if (aVal == null && bVal == null) return 0;
    if (aVal == null) return 1;
    if (bVal == null) return -1;

    let comparison = 0;
    if (typeof aVal === "string" && typeof bVal === "string") {
      comparison = aVal.localeCompare(bVal);
    } else if (typeof aVal === "number" && typeof bVal === "number") {
      comparison = aVal - bVal;
    } else {
      comparison = String(aVal).localeCompare(String(bVal));
    }

    return sortOrder === "desc" ? -comparison : comparison;
  });

  // Pagination
  const page = filters?.page ?? 1;
  const pageSize = filters?.pageSize ?? 10;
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
 * Get a master report by ID.
 * Throws if not found.
 */
export async function getById(id: string): Promise<MasterReport> {
  await randomDelay();

  const reports = getItem<MasterReport[]>(STORAGE_KEYS.MASTER_REPORTS) ?? [];
  const report = reports.find((r) => r.id === id);

  if (!report) {
    throw new Error(`Master report with ID "${id}" not found`);
  }

  return report;
}

/**
 * Create a new master report.
 * Saves to localStorage and creates an audit log entry.
 */
export async function create(
  input: Omit<CreateMasterReportInput, "mainImage" | "supportingImages"> & {
    mainImage: string;
    supportingImages: string[];
    createdBy: string;
  },
): Promise<MasterReport> {
  await randomDelay();

  const reports = getItem<MasterReport[]>(STORAGE_KEYS.MASTER_REPORTS) ?? [];
  const users = getItem<User[]>(STORAGE_KEYS.USERS) ?? [];
  const user = users.find((u) => u.id === input.createdBy);

  const now = new Date().toISOString();
  const newReport: MasterReport = {
    id: `report-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: input.title,
    disasterType: input.disasterType,
    province: input.province,
    provinceId: input.province, // In real app, this would be resolved from region data
    city: input.city,
    district: input.district,
    village: input.village,
    address: input.address,
    coordinates: input.coordinates,
    operationRadius: input.operationRadius,
    status: "draft",
    mainImage: input.mainImage,
    supportingImages: input.supportingImages,
    description: input.description,
    createdBy: input.createdBy,
    createdAt: now,
    updatedAt: now,
  };

  reports.push(newReport);
  setItem(STORAGE_KEYS.MASTER_REPORTS, reports);

  createAuditLog({
    userId: input.createdBy,
    userName: user?.name ?? "Unknown",
    action: "create",
    entityType: "master_report",
    entityId: newReport.id,
    entityName: newReport.title,
    details: {
      disasterType: newReport.disasterType,
      province: newReport.province,
      city: newReport.city,
    },
  });

  return newReport;
}

/**
 * Update the status of a master report.
 * Validates the transition against allowed transitions and creates an audit log entry.
 */
export async function updateStatus(
  id: string,
  status: MasterReportStatus,
  userId: string,
): Promise<MasterReport> {
  await randomDelay();

  const reports = getItem<MasterReport[]>(STORAGE_KEYS.MASTER_REPORTS) ?? [];
  const index = reports.findIndex((r) => r.id === id);

  if (index === -1) {
    throw new Error(`Master report with ID "${id}" not found`);
  }

  const report = reports[index];
  const allowedTransitions = REPORT_TRANSITIONS[report.status];

  if (!allowedTransitions.includes(status)) {
    throw new Error(
      `Invalid status transition from "${report.status}" to "${status}". Allowed: ${allowedTransitions.join(", ") || "none"}`,
    );
  }

  const users = getItem<User[]>(STORAGE_KEYS.USERS) ?? [];
  const user = users.find((u) => u.id === userId);

  const previousStatus = report.status;
  report.status = status;
  report.updatedAt = new Date().toISOString();

  reports[index] = report;
  setItem(STORAGE_KEYS.MASTER_REPORTS, reports);

  createAuditLog({
    userId,
    userName: user?.name ?? "Unknown",
    action: "status_change",
    entityType: "master_report",
    entityId: report.id,
    entityName: report.title,
    details: {
      fromStatus: previousStatus,
      toStatus: status,
    },
    previousValue: { status: previousStatus },
    newValue: { status },
  });

  return report;
}

/**
 * Get all master reports for a specific province.
 */
export async function getByProvince(
  provinceId: string,
): Promise<MasterReport[]> {
  await randomDelay();

  const reports = getItem<MasterReport[]>(STORAGE_KEYS.MASTER_REPORTS) ?? [];
  return reports.filter((r) => r.provinceId === provinceId);
}
