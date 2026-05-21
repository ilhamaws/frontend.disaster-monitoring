"use client";

import { useState } from "react";
import { useProvinceStats } from "@/features/dashboard/hooks/use-dashboard";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp } from "lucide-react";

export function ProvinceTable() {
  const { data, isLoading, isError } = useProvinceStats();
  const [showAll, setShowAll] = useState(false);

  if (isLoading) {
    return <LoadingSkeleton variant="table" count={5} />;
  }

  if (isError || !data) {
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-4 text-sm text-destructive">
        Gagal memuat data statistik provinsi.
      </div>
    );
  }

  const rows = showAll ? data : data.slice(0, 10);
  const hasMore = data.length > 10;

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="pb-3 pr-4 font-medium text-muted-foreground">
                Provinsi
              </th>
              <th className="pb-3 pr-4 font-medium text-muted-foreground text-center">
                Bencana
              </th>
              <th className="pb-3 pr-4 font-medium text-muted-foreground text-center">
                Tiket Aktif
              </th>
              <th className="pb-3 pr-4 font-medium text-muted-foreground text-center">
                Selesai
              </th>
              <th className="pb-3 font-medium text-muted-foreground">
                Tingkat Penyelesaian
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((province) => (
              <tr
                key={province.provinceId}
                className="border-b border-border/50 last:border-0"
              >
                <td className="py-3 pr-4 font-medium">
                  {province.provinceName}
                </td>
                <td className="py-3 pr-4 text-center">
                  {province.disasterCount}
                </td>
                <td className="py-3 pr-4 text-center">
                  {province.activeTickets}
                </td>
                <td className="py-3 pr-4 text-center">
                  {province.completedTickets}
                </td>
                <td className="py-3">
                  <div className="flex items-center gap-2">
                    <div className="h-2 flex-1 max-w-[120px] rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-green-500 transition-all"
                        style={{
                          width: `${Math.min(province.completionRate, 100)}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground w-10 text-right">
                      {province.completionRate.toFixed(0)}%
                    </span>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="py-8 text-center text-muted-foreground"
                >
                  Belum ada data provinsi.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {hasMore && (
        <div className="flex justify-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAll(!showAll)}
            className="text-xs gap-1"
          >
            {showAll ? (
              <>
                Tampilkan Lebih Sedikit
                <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                Tampilkan Semua ({data.length} provinsi)
                <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
