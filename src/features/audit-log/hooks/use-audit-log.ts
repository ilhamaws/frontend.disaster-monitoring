"use client";

import { useQuery } from "@tanstack/react-query";
import * as auditLogService from "@/services/audit-log-service";
import type { AuditLogFilters } from "@/services/audit-log-service";

export function useAuditLog(filters?: AuditLogFilters) {
  return useQuery({
    queryKey: ["audit-logs", filters],
    queryFn: () => auditLogService.getAll(filters),
  });
}
