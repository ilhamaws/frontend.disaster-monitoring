"use client";

import {
  Waves,
  Activity,
  Mountain,
  Flame,
  Sun,
  CloudLightning,
  MapPin,
  Calendar,
  User,
  Circle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { MasterReport } from "@/types";
import type { DisasterType } from "@/types/enums";
import { DISASTER_TYPE_ICONS } from "@/constants/ui";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Waves,
  Activity,
  Mountain,
  Flame,
  Sun,
  CloudLightning,
};

interface ReportInfoProps {
  report: MasterReport;
  creatorName?: string;
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
}

function DisasterTypeDisplay({ type }: { type: DisasterType }) {
  const config = DISASTER_TYPE_ICONS[type];
  const IconComponent = config ? ICON_MAP[config.icon] : null;

  return (
    <span className="inline-flex items-center gap-1.5">
      {IconComponent && (
        <IconComponent className="size-4 text-muted-foreground" />
      )}
      <span>{config?.label ?? type}</span>
    </span>
  );
}

export function ReportInfo({ report, creatorName }: ReportInfoProps) {
  const locationParts = [
    report.village,
    report.district,
    report.city,
    report.province,
  ].filter(Boolean);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Informasi Laporan</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Title */}
          <div className="sm:col-span-2">
            <p className="text-xs text-muted-foreground mb-1">Judul</p>
            <p className="text-sm font-medium">{report.title}</p>
          </div>

          {/* Disaster Type */}
          <div>
            <p className="text-xs text-muted-foreground mb-1">Jenis Bencana</p>
            <div className="text-sm">
              <DisasterTypeDisplay type={report.disasterType} />
            </div>
          </div>

          {/* Status */}
          <div>
            <p className="text-xs text-muted-foreground mb-1">Status</p>
            <StatusBadge status={report.status} variant="report" />
          </div>

          {/* Location */}
          <div className="sm:col-span-2">
            <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
              <MapPin className="size-3" />
              Lokasi
            </p>
            <p className="text-sm">{locationParts.join(", ")}</p>
            {report.address && (
              <p className="text-xs text-muted-foreground mt-0.5">
                {report.address}
              </p>
            )}
          </div>

          {/* Operation Radius */}
          <div>
            <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
              <Circle className="size-3" />
              Radius Operasi
            </p>
            <p className="text-sm">{report.operationRadius} meter</p>
          </div>

          {/* Creator */}
          <div>
            <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
              <User className="size-3" />
              Pelapor
            </p>
            <p className="text-sm">{creatorName ?? report.createdBy}</p>
          </div>

          {/* Created Date */}
          <div>
            <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
              <Calendar className="size-3" />
              Tanggal Dibuat
            </p>
            <p className="text-sm">{formatDate(report.createdAt)}</p>
          </div>

          {/* Updated Date */}
          <div>
            <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
              <Calendar className="size-3" />
              Terakhir Diperbarui
            </p>
            <p className="text-sm">{formatDate(report.updatedAt)}</p>
          </div>

          {/* Description */}
          {report.description && (
            <div className="sm:col-span-2">
              <p className="text-xs text-muted-foreground mb-1">Deskripsi</p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {report.description}
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
