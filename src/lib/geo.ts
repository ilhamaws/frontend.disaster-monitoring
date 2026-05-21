import type { Coordinates } from "@/types/common";

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Haversine formula to calculate distance between two coordinates.
 * Returns distance in meters.
 */
export function calculateDistance(
  coord1: Coordinates,
  coord2: Coordinates,
): number {
  const R = 6371000; // Earth's radius in meters
  const dLat = toRadians(coord2.latitude - coord1.latitude);
  const dLon = toRadians(coord2.longitude - coord1.longitude);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(coord1.latitude)) *
      Math.cos(toRadians(coord2.latitude)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Validate if upload coordinates are within the operation radius of a master report.
 */
export function validateGPS(
  uploadCoords: Coordinates,
  reportCoords: Coordinates,
  operationRadius: number,
): boolean {
  const distance = calculateDistance(uploadCoords, reportCoords);
  return distance <= operationRadius;
}
