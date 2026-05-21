"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { LayoutList, Map, Search, Plus } from "lucide-react";
import {
  Waves,
  Activity,
  Mountain,
  Flame,
  Sun,
  CloudLightning,
} from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ReportListFilters } from "@/features/master-reports/components/ReportListFilters";
import { ReportMapView } from "@/features/master-reports/components/ReportMapView";
import { useReports } from "@/features/master-reports/hooks/use-reports";
import type { MasterReport, ReportFilters } from "@/types";
import type { DisasterType, MasterReportStatus } from "@/types/enums";
import { DISASTER_TYPE_ICONS } from "@/constants/ui";

type ViewMode = "list" | "map";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Waves,
  Activity,
  Mountain,
  Flame,
  Sun,
  CloudLightning,
};

function DisasterTypeBadge({ type }: { type: DisasterType }) {
  const config = DISASTER_TYPE_ICONS[type];
  const IconComponent = config ? ICON_MAP[config.icon] : null;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
      {IconComponent && <IconComponent className="size-3" />}
      {config?.label ?? type}
    </span>
  );
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

const columns: ColumnDef<MasterReport, unknown>[] = [
  {
    accessorKey: "title",
    header: "Judul",
    cell: ({ row }) => (
      <span className="font-medium text-foreground">{row.original.title}</span>
    ),
  },
  {
    accessorKey: "disasterType",
    header: "Jenis Bencana",
    cell: ({ row }) => <DisasterTypeBadge type={row.original.disasterType} />,
  },
  {
    accessorKey: "province",
    header: "Provinsi",
  },
  {
    accessorKey: "city",
    header: "Kota/Kabupaten",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <StatusBadge status={row.original.status} variant="report" />
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Tanggal Dibuat",
    cell: ({ row }) => (
      <span className="text-muted-foreground">
        {formatDate(row.original.createdAt)}
      </span>
    ),
  },
];

export default function ReportsPage() {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});

  const filters: ReportFilters = useMemo(
    () => ({
      search: searchTerm || undefined,
      province: filterValues.province || undefined,
      disasterType: (filterValues.disasterType as DisasterType) || undefined,
      status: (filterValues.status as MasterReportStatus) || undefined,
      dateFrom: filterValues.dateFrom || undefined,
      dateTo: filterValues.dateTo || undefined,
      page: currentPage,
      pageSize: 10,
    }),
    [searchTerm, filterValues, currentPage],
  );

  const { data, isLoading } = useReports(filters);

  const reports = data?.data ?? [];
  const totalItems = data?.total ?? 0;

  const handleFilterChange = (key: string, value: string) => {
    setFilterValues((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const handleFilterReset = () => {
    setFilterValues({});
    setCurrentPage(1);
  };

  const handleRowClick = (report: MasterReport) => {
    router.push(`/reports/${report.id}`);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Laporan Induk
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Daftar laporan induk bencana. Setiap laporan induk berisi
            tiket-tiket tugas yang harus dikerjakan oleh petugas lapangan.
          </p>
        </div>
        <Button
          onClick={() => router.push("/reports/create")}
          className="gap-1.5"
        >
          <Plus className="size-4" />
          <span className="hidden sm:inline">Tambah Laporan</span>
        </Button>
      </div>

      {/* Search + View Toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Cari judul, kode, provinsi, atau kota..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="pl-9"
          />
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-border p-1">
          <Button
            variant={viewMode === "list" ? "default" : "ghost"}
            size="sm"
            onClick={() => setViewMode("list")}
            aria-label="Tampilan daftar"
          >
            <LayoutList className="size-4" />
          </Button>
          <Button
            variant={viewMode === "map" ? "default" : "ghost"}
            size="sm"
            onClick={() => setViewMode("map")}
            aria-label="Tampilan peta"
          >
            <Map className="size-4" />
          </Button>
        </div>
      </div>

      {/* Filters */}
      <ReportListFilters
        values={filterValues}
        onChange={handleFilterChange}
        onReset={handleFilterReset}
      />

      {/* Content */}
      {viewMode === "list" ? (
        <DataTable
          columns={columns}
          data={reports}
          loading={isLoading}
          onRowClick={handleRowClick}
          totalItems={totalItems}
          currentPage={currentPage}
          onPageChange={handlePageChange}
          pageSize={10}
        />
      ) : (
        <ReportMapView reports={reports} />
      )}
    </div>
  );
}
