"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as masterReportService from "@/services/master-report-service";
import type { ReportFilters } from "@/types";
import type { MasterReportStatus } from "@/types/enums";

export function useReports(filters?: ReportFilters) {
  return useQuery({
    queryKey: ["master-reports", filters],
    queryFn: () => masterReportService.getAll(filters),
  });
}

export function useReport(id: string) {
  return useQuery({
    queryKey: ["master-reports", id],
    queryFn: () => masterReportService.getById(id),
    enabled: !!id,
  });
}

export function useCreateReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: masterReportService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["master-reports"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
    },
  });
}

export function useUpdateReportStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
      userId,
    }: {
      id: string;
      status: MasterReportStatus;
      userId: string;
    }) => masterReportService.updateStatus(id, status, userId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["master-reports"] });
      queryClient.invalidateQueries({
        queryKey: ["master-reports", variables.id],
      });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
    },
  });
}
