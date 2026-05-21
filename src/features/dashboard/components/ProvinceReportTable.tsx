"use client";

import { useRouter } from "next/navigation";
import type { MasterReport } from "@/types";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { DISASTER_TYPE_ICONS } from "@/constants/ui";

interface ProvinceReportTableProps {
  reports: MasterReport[];
}

export function ProvinceReportTable({ reports }: ProvinceReportTableProps) {
  const router = useRouter();

  if (reports.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground text-sm">
        Belum ada laporan
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left py-3 px-2 font-medium text-muted-foreground">
              Judul
            </th>
            <th className="text-left py-3 px-2 font-medium text-muted-foreground">
              Jenis Bencana
            </th>
            <th className="text-left py-3 px-2 font-medium text-muted-foreground">
              Status
            </th>
            <th className="text-left py-3 px-2 font-medium text-muted-foreground">
              Kota
            </th>
            <th className="text-left py-3 px-2 font-medium text-muted-foreground">
              Tanggal
            </th>
          </tr>
        </thead>
        <tbody>
          {reports.map((report) => (
            <tr
              key={report.id}
              className="border-b border-border hover:bg-muted/50 cursor-pointer transition-colors"
              onClick={() => router.push(`/reports/${report.id}`)}
            >
              <td className="py-3 px-2 font-medium">{report.title}</td>
              <td className="py-3 px-2">
                {DISASTER_TYPE_ICONS[report.disasterType]?.label ??
                  report.disasterType}
              </td>
              <td className="py-3 px-2">
                <StatusBadge status={report.status} variant="report" />
              </td>
              <td className="py-3 px-2 text-muted-foreground">{report.city}</td>
              <td className="py-3 px-2 text-muted-foreground">
                {new Date(report.createdAt).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
