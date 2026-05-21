"use client";

import { FilterPanel } from "@/components/shared/FilterPanel";
import type { FilterConfig } from "@/types/common";
import type { DisasterType, MasterReportStatus } from "@/types/enums";

const DISASTER_TYPE_OPTIONS: { label: string; value: DisasterType }[] = [
  { label: "Flood", value: "flood" },
  { label: "Earthquake", value: "earthquake" },
  { label: "Landslide", value: "landslide" },
  { label: "Fire", value: "fire" },
  { label: "Tsunami", value: "tsunami" },
  { label: "Volcanic Eruption", value: "volcanic_eruption" },
  { label: "Drought", value: "drought" },
  { label: "Storm", value: "storm" },
];

const STATUS_OPTIONS: { label: string; value: MasterReportStatus }[] = [
  { label: "Draft", value: "draft" },
  { label: "Pending Verification", value: "pending_verification" },
  { label: "Active", value: "active" },
  { label: "Completed", value: "completed" },
  { label: "Closed", value: "closed" },
  { label: "Reopened", value: "reopened" },
];

const FILTERS: FilterConfig[] = [
  {
    key: "province",
    label: "Provinsi",
    type: "text",
  },
  {
    key: "disasterType",
    label: "Jenis Bencana",
    type: "select",
    options: DISASTER_TYPE_OPTIONS,
  },
  {
    key: "status",
    label: "Status",
    type: "select",
    options: STATUS_OPTIONS,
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

interface ReportListFiltersProps {
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  onReset: () => void;
}

export function ReportListFilters({
  values,
  onChange,
  onReset,
}: ReportListFiltersProps) {
  return (
    <FilterPanel
      filters={FILTERS}
      values={values}
      onChange={onChange}
      onReset={onReset}
    />
  );
}
