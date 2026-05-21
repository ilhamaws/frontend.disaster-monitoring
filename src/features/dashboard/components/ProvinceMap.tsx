"use client";

import dynamic from "next/dynamic";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import type { MasterReport } from "@/types";

const ProvinceMapInner = dynamic(
  () =>
    import("./ProvinceMapInner").then((mod) => ({
      default: mod.ProvinceMapInner,
    })),
  {
    ssr: false,
    loading: () => <LoadingSkeleton variant="map" />,
  },
);

interface ProvinceMapProps {
  reports: MasterReport[];
  center: { lat: number; lng: number };
  provinceId?: string;
}

export function ProvinceMap({ reports, center, provinceId }: ProvinceMapProps) {
  return (
    <ProvinceMapInner
      reports={reports}
      center={center}
      provinceId={provinceId}
    />
  );
}
