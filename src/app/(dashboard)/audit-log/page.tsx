"use client";

import { useState } from "react";
import { FilterPanel } from "@/components/shared/FilterPanel";
import { AuditLogTable } from "@/features/audit-log/components/AuditLogTable";
import { useAuditLog } from "@/features/audit-log/hooks/use-audit-log";
import type { AuditLogFilters } from "@/services/audit-log-service";
import type { FilterConfig } from "@/types/common";

const filterConfigs: FilterConfig[] = [
  {
    key: "entityType",
    label: "Tipe Entitas",
    type: "select",
    options: [
      { label: "Laporan", value: "master_report" },
      { label: "Tiket", value: "ticket" },
      { label: "Progress", value: "ticket_progress" },
      { label: "Pengguna", value: "user" },
    ],
  },
  {
    key: "action",
    label: "Tipe Aksi",
    type: "select",
    options: [
      { label: "Create", value: "create" },
      { label: "Update", value: "update" },
      { label: "Delete", value: "delete" },
      { label: "Approval", value: "approval" },
      { label: "Status Change", value: "status_change" },
      { label: "Login", value: "login" },
      { label: "Logout", value: "logout" },
    ],
  },
  {
    key: "dateFrom",
    label: "Dari Tanggal",
    type: "date",
  },
  {
    key: "dateTo",
    label: "Sampai Tanggal",
    type: "date",
  },
];

export default function AuditLogPage() {
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);

  const queryFilters: AuditLogFilters = {
    entityType:
      (filters.entityType as AuditLogFilters["entityType"]) || undefined,
    action: (filters.action as AuditLogFilters["action"]) || undefined,
    dateFrom: filters.dateFrom || undefined,
    dateTo: filters.dateTo || undefined,
    page,
    pageSize: 20,
  };

  const { data, isLoading } = useAuditLog(queryFilters);

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1); // Reset to first page on filter change
  };

  const handleReset = () => {
    setFilters({});
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Audit Log</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Riwayat aktivitas dan perubahan dalam sistem
        </p>
      </div>

      {/* Filter Panel */}
      <FilterPanel
        filters={filterConfigs}
        values={filters}
        onChange={handleFilterChange}
        onReset={handleReset}
      />

      {/* Audit Log Table */}
      <AuditLogTable
        data={data?.data ?? []}
        loading={isLoading}
        totalItems={data?.total}
        currentPage={page}
        onPageChange={setPage}
      />
    </div>
  );
}
