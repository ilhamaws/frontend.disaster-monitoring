"use client";

import dynamic from "next/dynamic";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

const IndonesiaHeatmapInner = dynamic(
  () =>
    import("./IndonesiaHeatmapInner").then((mod) => ({
      default: mod.IndonesiaHeatmapInner,
    })),
  {
    ssr: false,
    loading: () => <LoadingSkeleton variant="map" />,
  },
);

export function IndonesiaHeatmap() {
  return <IndonesiaHeatmapInner />;
}
