"use client";

import dynamic from "next/dynamic";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import type { Coordinates } from "@/types/common";

const CoordinatePickerInner = dynamic(
  () =>
    import("./CoordinatePickerInner").then((mod) => ({
      default: mod.CoordinatePickerInner,
    })),
  {
    ssr: false,
    loading: () => <LoadingSkeleton variant="map" />,
  },
);

interface CoordinatePickerProps {
  value: Coordinates | null;
  onChange: (coords: Coordinates) => void;
  radius?: number;
  center?: Coordinates;
  zoom?: number;
  className?: string;
}

export function CoordinatePicker(props: CoordinatePickerProps) {
  return <CoordinatePickerInner {...props} />;
}
