"use client";

import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { MasterReport } from "@/types";
import { DISASTER_TYPE_ICONS, REPORT_STATUS_COLORS } from "@/constants/ui";
import type { DisasterType, MasterReportStatus } from "@/types/enums";

const PIE_COLORS = [
  "#3b82f6",
  "#ef4444",
  "#f59e0b",
  "#10b981",
  "#8b5cf6",
  "#ec4899",
  "#06b6d4",
  "#f97316",
];

const STATUS_COLORS: Record<string, string> = {
  draft: "#9ca3af",
  pending_verification: "#eab308",
  active: "#3b82f6",
  completed: "#22c55e",
  closed: "#64748b",
  reopened: "#f97316",
};

interface ProvinceChartsProps {
  reports: MasterReport[];
}

export function ProvinceCharts({ reports }: ProvinceChartsProps) {
  // Disaster type distribution
  const typeCountMap = new Map<DisasterType, number>();
  for (const report of reports) {
    typeCountMap.set(
      report.disasterType,
      (typeCountMap.get(report.disasterType) ?? 0) + 1,
    );
  }
  const typeData = Array.from(typeCountMap.entries()).map(([type, count]) => ({
    name: DISASTER_TYPE_ICONS[type]?.label ?? type,
    value: count,
  }));

  // Status distribution
  const statusCountMap = new Map<MasterReportStatus, number>();
  for (const report of reports) {
    statusCountMap.set(
      report.status,
      (statusCountMap.get(report.status) ?? 0) + 1,
    );
  }
  const statusData = Array.from(statusCountMap.entries()).map(
    ([status, count]) => ({
      name: REPORT_STATUS_COLORS[status]?.label ?? status,
      count,
      fill: STATUS_COLORS[status] ?? "#9ca3af",
    }),
  );

  if (reports.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground text-sm">
        Belum ada data untuk ditampilkan
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Disaster Type Pie Chart */}
      <div>
        <h4 className="text-sm font-medium text-muted-foreground mb-3">
          Distribusi Jenis Bencana
        </h4>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={typeData}
                cx="50%"
                cy="50%"
                outerRadius={70}
                dataKey="value"
                label={({ name, percent }) =>
                  `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                }
                labelLine={false}
              >
                {typeData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={PIE_COLORS[index % PIE_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid hsl(var(--border))",
                  backgroundColor: "hsl(var(--card))",
                  fontSize: "12px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Status Bar Chart */}
      <div>
        <h4 className="text-sm font-medium text-muted-foreground mb-3">
          Distribusi Status
        </h4>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={statusData}
              margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
            >
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid hsl(var(--border))",
                  backgroundColor: "hsl(var(--card))",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} name="Jumlah">
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
