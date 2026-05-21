import type { DisasterType } from "./enums";

export interface ProvinceStats {
  provinceId: string;
  provinceName: string;
  disasterCount: number;
  activeTickets: number;
  completedTickets: number;
  totalBudget: number;
  completionRate: number;
}

export interface DashboardSummary {
  totalActiveDisasters: number;
  totalActiveTickets: number;
  totalCompletedTickets: number;
  totalOngoingBudget: number;
}

export interface DisasterCategoryStats {
  type: DisasterType;
  count: number;
  percentage: number;
}

export interface ProvinceHeatmapData {
  provinceId: string;
  provinceName: string;
  disasterCount: number;
  intensity: number; // 0-1 normalized value for color mapping
}
