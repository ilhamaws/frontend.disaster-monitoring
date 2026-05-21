"use client";

import { use, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FilterPanel } from "@/components/shared/FilterPanel";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { ProvinceStats } from "@/features/dashboard/components/ProvinceStats";
import { ProvinceMap } from "@/features/dashboard/components/ProvinceMap";
import { ProvinceReportTable } from "@/features/dashboard/components/ProvinceReportTable";
import { ProvinceCharts } from "@/features/dashboard/components/ProvinceCharts";
import { useReports } from "@/features/master-reports/hooks/use-reports";
import { PROVINCE_CENTERS } from "@/data/indonesia-provinces-geo";
import type { FilterConfig } from "@/types/common";
import type { DisasterType, MasterReportStatus } from "@/types/enums";

const FILTER_CONFIGS: FilterConfig[] = [
  {
    key: "disasterType",
    label: "Jenis Bencana",
    type: "select",
    options: [
      { label: "Banjir", value: "flood" },
      { label: "Gempa Bumi", value: "earthquake" },
      { label: "Tanah Longsor", value: "landslide" },
      { label: "Kebakaran", value: "fire" },
      { label: "Tsunami", value: "tsunami" },
      { label: "Erupsi Gunung", value: "volcanic_eruption" },
      { label: "Kekeringan", value: "drought" },
      { label: "Badai", value: "storm" },
    ],
  },
  {
    key: "status",
    label: "Status",
    type: "select",
    options: [
      { label: "Draft", value: "draft" },
      { label: "Pending Verification", value: "pending_verification" },
      { label: "Active", value: "active" },
      { label: "Completed", value: "completed" },
      { label: "Closed", value: "closed" },
      { label: "Reopened", value: "reopened" },
    ],
  },
];

interface ProvinceDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function ProvinceDetailPage({
  params,
}: ProvinceDetailPageProps) {
  const { id: provinceId } = use(params);
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});

  const provinceCenter = PROVINCE_CENTERS[provinceId];
  const provinceName = provinceCenter?.name ?? "Provinsi";

  // Fetch reports filtered by province
  const { data: reportsData, isLoading } = useReports({
    province: provinceId,
    pageSize: 100,
  });

  const allReports = reportsData?.data ?? [];

  // Apply local filters
  const filteredReports = useMemo(() => {
    let result = allReports;

    if (filterValues.disasterType) {
      result = result.filter(
        (r) => r.disasterType === (filterValues.disasterType as DisasterType),
      );
    }

    if (filterValues.status) {
      result = result.filter(
        (r) => r.status === (filterValues.status as MasterReportStatus),
      );
    }

    return result;
  }, [allReports, filterValues]);

  function handleFilterChange(key: string, value: string) {
    setFilterValues((prev) => ({ ...prev, [key]: value }));
  }

  function handleFilterReset() {
    setFilterValues({});
  }

  return (
    <div className="space-y-6">
      {/* Back button and title */}
      <div className="space-y-2">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="gap-1.5 -ml-2">
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Dashboard
          </Button>
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">
          {provinceName}
        </h1>
        <p className="text-sm text-muted-foreground">
          Detail bencana dan laporan di provinsi {provinceName}
        </p>
      </div>

      {/* Province Stats */}
      <ProvinceStats reports={allReports} isLoading={isLoading} />

      {/* Province Map */}
      <Card>
        <CardHeader>
          <CardTitle>Peta Bencana</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <LoadingSkeleton variant="map" />
          ) : provinceCenter ? (
            <ProvinceMap
              reports={allReports}
              center={provinceCenter}
              provinceId={provinceId}
            />
          ) : (
            <div className="text-center py-8 text-muted-foreground text-sm">
              Data lokasi provinsi tidak tersedia
            </div>
          )}
        </CardContent>
      </Card>

      {/* Province Charts */}
      <Card>
        <CardHeader>
          <CardTitle>Statistik Bencana</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <LoadingSkeleton variant="card" count={2} />
          ) : (
            <ProvinceCharts reports={allReports} />
          )}
        </CardContent>
      </Card>

      {/* Report Table with Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Laporan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FilterPanel
            filters={FILTER_CONFIGS}
            values={filterValues}
            onChange={handleFilterChange}
            onReset={handleFilterReset}
          />
          {isLoading ? (
            <LoadingSkeleton variant="table" count={5} />
          ) : (
            <ProvinceReportTable reports={filteredReports} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
