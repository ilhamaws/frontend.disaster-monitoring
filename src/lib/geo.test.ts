import { describe, it, expect } from "vitest";
import { calculateDistance, validateGPS } from "./geo";
import type { Coordinates } from "@/types/common";

describe("calculateDistance", () => {
  it("returns 0 for the same point", () => {
    const point: Coordinates = { latitude: -6.2088, longitude: 106.8456 };
    expect(calculateDistance(point, point)).toBe(0);
  });

  it("calculates known distance between Jakarta and Bandung (~120km)", () => {
    const jakarta: Coordinates = { latitude: -6.2088, longitude: 106.8456 };
    const bandung: Coordinates = { latitude: -6.9175, longitude: 107.6191 };

    const distance = calculateDistance(jakarta, bandung);

    // Jakarta to Bandung is approximately 120-130 km
    expect(distance).toBeGreaterThan(110_000);
    expect(distance).toBeLessThan(140_000);
  });

  it("handles antipodal points (maximum distance ~20,000 km)", () => {
    const point1: Coordinates = { latitude: 0, longitude: 0 };
    const point2: Coordinates = { latitude: 0, longitude: 180 };

    const distance = calculateDistance(point1, point2);

    // Half the Earth's circumference ≈ 20,015 km
    expect(distance).toBeGreaterThan(20_000_000);
    expect(distance).toBeLessThan(20_100_000);
  });

  it("handles equator crossing", () => {
    const north: Coordinates = { latitude: 1, longitude: 106 };
    const south: Coordinates = { latitude: -1, longitude: 106 };

    const distance = calculateDistance(north, south);

    // 2 degrees of latitude ≈ 222 km
    expect(distance).toBeGreaterThan(220_000);
    expect(distance).toBeLessThan(224_000);
  });

  it("is symmetric (distance A→B equals B→A)", () => {
    const a: Coordinates = { latitude: -6.2088, longitude: 106.8456 };
    const b: Coordinates = { latitude: -7.7956, longitude: 110.3695 };

    expect(calculateDistance(a, b)).toBeCloseTo(calculateDistance(b, a), 5);
  });
});

describe("validateGPS", () => {
  it("returns true when upload is within operation radius", () => {
    const reportCoords: Coordinates = {
      latitude: -6.2088,
      longitude: 106.8456,
    };
    // Point ~500m away
    const uploadCoords: Coordinates = {
      latitude: -6.2043,
      longitude: 106.8456,
    };

    expect(validateGPS(uploadCoords, reportCoords, 1000)).toBe(true);
  });

  it("returns false when upload is outside operation radius", () => {
    const reportCoords: Coordinates = {
      latitude: -6.2088,
      longitude: 106.8456,
    };
    // Bandung is ~120km away
    const uploadCoords: Coordinates = {
      latitude: -6.9175,
      longitude: 107.6191,
    };

    expect(validateGPS(uploadCoords, reportCoords, 1000)).toBe(false);
  });

  it("returns true when upload is exactly at the report location", () => {
    const coords: Coordinates = { latitude: -6.2088, longitude: 106.8456 };

    expect(validateGPS(coords, coords, 100)).toBe(true);
  });

  it("returns true when distance equals the operation radius", () => {
    const reportCoords: Coordinates = { latitude: 0, longitude: 0 };
    // 1 degree of latitude at equator ≈ 111,195 meters
    const uploadCoords: Coordinates = { latitude: 1, longitude: 0 };

    const distance = calculateDistance(uploadCoords, reportCoords);
    // Use the exact calculated distance as the radius
    expect(validateGPS(uploadCoords, reportCoords, distance)).toBe(true);
  });
});
