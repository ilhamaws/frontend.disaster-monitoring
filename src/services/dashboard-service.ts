/**
 * Mock dashboard service.
 * Provides summary stats, province stats, disaster categories, recent activities, and heatmap data.
 */

import type {
  MasterReport,
  Ticket,
  AuditLogEntry,
  DashboardSummary,
  ProvinceStats,
  DisasterCategoryStats,
  ProvinceHeatmapData,
} from "@/types";
import type { DisasterType } from "@/types/enums";
import { getItem } from "@/lib/storage";
import { STORAGE_KEYS } from "@/services/init-service";

function randomDelay(): Promise<void> {
  const delay = Math.floor(Math.random() * 300) + 200;
  return new Promise((resolve) => setTimeout(resolve, delay));
}

/**
 * Get dashboard summary statistics.
 * Computes totals from stored reports and tickets.
 */
export async function getSummary(): Promise<DashboardSummary> {
  await randomDelay();

  const reports = getItem<MasterReport[]>(STORAGE_KEYS.MASTER_REPORTS) ?? [];
  const tickets = getItem<Ticket[]>(STORAGE_KEYS.TICKETS) ?? [];

  const activeStatuses = ["active", "reopened"];
  const totalActiveDisasters = reports.filter((r) =>
    activeStatuses.includes(r.status),
  ).length;

  const totalActiveTickets = tickets.filter((t) => t.status !== "done").length;

  const totalCompletedTickets = tickets.filter(
    (t) => t.status === "done",
  ).length;

  const totalOngoingBudget = tickets
    .filter((t) => t.status !== "done" && t.estimatedCost)
    .reduce((sum, t) => sum + (t.estimatedCost ?? 0), 0);

  return {
    totalActiveDisasters,
    totalActiveTickets,
    totalCompletedTickets,
    totalOngoingBudget,
  };
}

/**
 * Get statistics aggregated by province.
 */
export async function getProvinceStats(): Promise<ProvinceStats[]> {
  await randomDelay();

  const reports = getItem<MasterReport[]>(STORAGE_KEYS.MASTER_REPORTS) ?? [];
  const tickets = getItem<Ticket[]>(STORAGE_KEYS.TICKETS) ?? [];

  // Group reports by province
  const provinceMap = new Map<
    string,
    { provinceId: string; provinceName: string; reportIds: string[] }
  >();

  for (const report of reports) {
    const existing = provinceMap.get(report.provinceId);
    if (existing) {
      existing.reportIds.push(report.id);
    } else {
      provinceMap.set(report.provinceId, {
        provinceId: report.provinceId,
        provinceName: report.province,
        reportIds: [report.id],
      });
    }
  }

  const stats: ProvinceStats[] = [];

  for (const [, province] of provinceMap) {
    const provinceTickets = tickets.filter((t) =>
      province.reportIds.includes(t.masterReportId),
    );

    const activeTickets = provinceTickets.filter(
      (t) => t.status !== "done",
    ).length;
    const completedTickets = provinceTickets.filter(
      (t) => t.status === "done",
    ).length;
    const totalBudget = provinceTickets.reduce(
      (sum, t) => sum + (t.estimatedCost ?? 0),
      0,
    );
    const totalTickets = provinceTickets.length;
    const completionRate =
      totalTickets > 0 ? (completedTickets / totalTickets) * 100 : 0;

    stats.push({
      provinceId: province.provinceId,
      provinceName: province.provinceName,
      disasterCount: province.reportIds.length,
      activeTickets,
      completedTickets,
      totalBudget,
      completionRate: Math.round(completionRate * 100) / 100,
    });
  }

  // Sort by disaster count descending
  stats.sort((a, b) => b.disasterCount - a.disasterCount);

  return stats;
}

/**
 * Get disaster category statistics (count by disaster type).
 */
export async function getDisasterCategories(): Promise<
  DisasterCategoryStats[]
> {
  await randomDelay();

  const reports = getItem<MasterReport[]>(STORAGE_KEYS.MASTER_REPORTS) ?? [];

  const countMap = new Map<DisasterType, number>();
  for (const report of reports) {
    countMap.set(
      report.disasterType,
      (countMap.get(report.disasterType) ?? 0) + 1,
    );
  }

  const total = reports.length;
  const stats: DisasterCategoryStats[] = [];

  for (const [type, count] of countMap) {
    stats.push({
      type,
      count,
      percentage: total > 0 ? Math.round((count / total) * 10000) / 100 : 0,
    });
  }

  // Sort by count descending
  stats.sort((a, b) => b.count - a.count);

  return stats;
}

/**
 * Get recent activities (latest N audit log entries).
 */
export async function getRecentActivities(
  limit: number = 10,
): Promise<AuditLogEntry[]> {
  await randomDelay();

  const logs = getItem<AuditLogEntry[]>(STORAGE_KEYS.AUDIT_LOGS) ?? [];

  // Sort by timestamp descending and take the first N
  const sorted = [...logs].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );

  return sorted.slice(0, limit);
}

/**
 * Get heatmap data for the Indonesia map.
 * Returns province disaster counts with normalized intensity values.
 */
export async function getHeatmapData(): Promise<ProvinceHeatmapData[]> {
  await randomDelay();

  const reports = getItem<MasterReport[]>(STORAGE_KEYS.MASTER_REPORTS) ?? [];

  // Count disasters per province
  const provinceCountMap = new Map<
    string,
    { provinceName: string; count: number }
  >();

  for (const report of reports) {
    const existing = provinceCountMap.get(report.provinceId);
    if (existing) {
      existing.count++;
    } else {
      provinceCountMap.set(report.provinceId, {
        provinceName: report.province,
        count: 1,
      });
    }
  }

  // Find max count for normalization
  let maxCount = 0;
  for (const [, data] of provinceCountMap) {
    if (data.count > maxCount) {
      maxCount = data.count;
    }
  }

  const heatmapData: ProvinceHeatmapData[] = [];

  for (const [provinceId, data] of provinceCountMap) {
    heatmapData.push({
      provinceId,
      provinceName: data.provinceName,
      disasterCount: data.count,
      intensity: maxCount > 0 ? data.count / maxCount : 0,
    });
  }

  // Sort by disaster count descending
  heatmapData.sort((a, b) => b.disasterCount - a.disasterCount);

  return heatmapData;
}
