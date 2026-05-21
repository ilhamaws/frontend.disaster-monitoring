"use client";

import dynamic from "next/dynamic";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import type { Coordinates } from "@/types";

const ReportMapInner = dynamic(
  () =>
    import("./ReportMapInner").then((mod) => ({
      default: mod.ReportMapInner,
    })),
  {
    ssr: false,
    loading: () => <LoadingSkeleton variant="map" />,
  },
);

interface ReportMapProps {
  coordinates: Coordinates;
  operationRadius: number;
  title: string;
}

export function ReportMap({
  coordinates,
  operationRadius,
  title,
}: ReportMapProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Peta Lokasi</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[350px] w-full rounded-lg overflow-hidden">
          <ReportMapInner
            coordinates={coordinates}
            operationRadius={operationRadius}
            title={title}
          />
        </div>
        <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
          <span>
            Koordinat: {coordinates.latitude.toFixed(6)},{" "}
            {coordinates.longitude.toFixed(6)}
          </span>
          <span>Radius: {operationRadius}m</span>
        </div>
      </CardContent>
    </Card>
  );
}
