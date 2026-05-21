import type {
  AuditAction,
  DisasterType,
  MasterReportStatus,
  TicketPriority,
  TicketStatus,
  UserRole,
} from "./enums";
import type { Permission } from "./permissions";
import type { Coordinates } from "./common";

// === Core Entities ===

export interface User {
  id: string;
  name: string;
  email: string;
  password: string; // hashed mock
  role: UserRole;
  permissions: Permission[]; // custom granular permissions
  status: "active" | "inactive";
  avatarUrl?: string;
  createdAt: string; // ISO 8601
  updatedAt: string;
}

export interface MasterReport {
  id: string;
  title: string;
  disasterType: DisasterType;
  province: string;
  provinceId: string;
  city: string;
  district: string;
  village?: string;
  address: string;
  coordinates: Coordinates;
  operationRadius: number; // meters
  status: MasterReportStatus;
  mainImage: string; // base64 or data URL
  supportingImages: string[];
  description: string;
  createdBy: string; // user ID
  createdAt: string;
  updatedAt: string;
}

export interface Ticket {
  id: string;
  masterReportId: string;
  title: string;
  description: string;
  assigneeId: string; // field officer user ID
  status: TicketStatus;
  priority: TicketPriority;
  progress: number; // 0-100
  estimatedCost?: number;
  dueDate?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface TicketProgress {
  id: string;
  ticketId: string;
  progress: number; // 0-100, 5% increments
  notes: string;
  photos: string[]; // base64 or data URLs
  coordinates: Coordinates;
  gpsValid: boolean; // result of GPS validation
  createdBy: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  userId: string;
  userName: string;
  action: AuditAction;
  entityType: "master_report" | "ticket" | "ticket_progress" | "user";
  entityId: string;
  entityName: string;
  details: Record<string, unknown>;
  previousValue?: Record<string, unknown>;
  newValue?: Record<string, unknown>;
  timestamp: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "assignment" | "status_change" | "revision" | "verification";
  entityType: string;
  entityId: string;
  read: boolean;
  createdAt: string;
}

// Re-export all types from sub-modules for convenience
export type { Permission } from "./permissions";
export { DEFAULT_ROLE_PERMISSIONS } from "./permissions";
export type {
  UserRole,
  MasterReportStatus,
  TicketStatus,
  TicketPriority,
  DisasterType,
  AuditAction,
} from "./enums";
export type {
  Coordinates,
  PaginatedResult,
  FilterConfig,
  ReportFilters,
} from "./common";
export type {
  ProvinceStats,
  DashboardSummary,
  DisasterCategoryStats,
  ProvinceHeatmapData,
} from "./dashboard";
export type {
  CreateMasterReportInput,
  CreateTicketInput,
  UploadProgressInput,
  CreateUserInput,
} from "./forms";
export type { Province, Regency, District, Village } from "./regions";
