import type { DisasterType, MasterReportStatus, TicketPriority } from "./enums";

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface FilterConfig {
  key: string;
  label: string;
  type: "select" | "date" | "text" | "range";
  options?: { label: string; value: string }[];
}

export interface ReportFilters {
  search?: string;
  province?: string;
  city?: string;
  disasterType?: DisasterType;
  status?: MasterReportStatus;
  priority?: TicketPriority;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}
