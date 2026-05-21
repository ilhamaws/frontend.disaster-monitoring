"use client";

import dynamic from "next/dynamic";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import type { MasterReport } from "@/types";

const ReportMapViewInner = dynamic(
  () =>
    import("./ReportMapViewInner").then((mod) => ({
      default: mod.ReportMapViewInner,
    })),
  {
    ssr: false,
    loading: () => <LoadingSkeleton variant="map" />,
  },
);

interface ReportMapViewProps {
  reports: MasterReport[];
}

export function ReportMapView({ reports }: ReportMapViewProps) {
  return <ReportMapViewInner reports={reports} />;
}
