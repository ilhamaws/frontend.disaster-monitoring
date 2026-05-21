"use client";

import { useQuery } from "@tanstack/react-query";
import * as dashboardService from "@/services/dashboard-service";

export function useDashboardSummary() {
  return useQuery({
    queryKey: ["dashboard", "summary"],
    queryFn: () => dashboardService.getSummary(),
  });
}

export function useProvinceStats() {
  return useQuery({
    queryKey: ["dashboard", "province-stats"],
    queryFn: () => dashboardService.getProvinceStats(),
  });
}

export function useDisasterCategories() {
  return useQuery({
    queryKey: ["dashboard", "disaster-categories"],
    queryFn: () => dashboardService.getDisasterCategories(),
  });
}

export function useRecentActivities(limit: number = 10) {
  return useQuery({
    queryKey: ["dashboard", "recent-activities", limit],
    queryFn: () => dashboardService.getRecentActivities(limit),
  });
}

export function useHeatmapData() {
  return useQuery({
    queryKey: ["dashboard", "heatmap"],
    queryFn: () => dashboardService.getHeatmapData(),
  });
}
