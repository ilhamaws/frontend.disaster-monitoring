/**
 * Simplified GeoJSON polygon data for Indonesian provinces.
 * Uses approximate boundary coordinates (4-8 points per province) for choropleth rendering.
 * GeoJSON uses [longitude, latitude] coordinate order.
 *
 * Provinces included: the 10 main provinces used in mock disaster data.
 */

import type { FeatureCollection, Feature, Polygon } from "geojson";

export interface ProvinceProperties {
  provinceId: string;
  name: string;
}

export type IndonesiaGeoJSON = FeatureCollection<Polygon, ProvinceProperties>;

export const INDONESIA_PROVINCES_GEOJSON: IndonesiaGeoJSON = {
  type: "FeatureCollection",
  features: [
    // 31 - DKI Jakarta
    {
      type: "Feature",
      properties: { provinceId: "31", name: "DKI Jakarta" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [106.69, -6.09],
            [106.97, -6.09],
            [106.97, -6.28],
            [106.84, -6.37],
            [106.69, -6.28],
            [106.69, -6.09],
          ],
        ],
      },
    },
    // 32 - Jawa Barat
    {
      type: "Feature",
      properties: { provinceId: "32", name: "Jawa Barat" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [106.4, -6.2],
            [107.0, -6.1],
            [108.3, -6.7],
            [108.5, -7.1],
            [108.1, -7.7],
            [107.3, -7.6],
            [106.5, -7.2],
            [106.4, -6.7],
            [106.4, -6.2],
          ],
        ],
      },
    },
    // 33 - Jawa Tengah
    {
      type: "Feature",
      properties: { provinceId: "33", name: "Jawa Tengah" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [108.5, -6.6],
            [109.5, -6.5],
            [110.9, -6.7],
            [111.1, -7.0],
            [110.9, -7.7],
            [110.0, -8.0],
            [109.0, -7.7],
            [108.5, -7.3],
            [108.5, -6.6],
          ],
        ],
      },
    },
    // 34 - DI Yogyakarta
    {
      type: "Feature",
      properties: { provinceId: "34", name: "DI Yogyakarta" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [110.0, -7.55],
            [110.6, -7.55],
            [110.7, -7.75],
            [110.5, -8.0],
            [110.1, -8.0],
            [110.0, -7.8],
            [110.0, -7.55],
          ],
        ],
      },
    },
    // 35 - Jawa Timur
    {
      type: "Feature",
      properties: { provinceId: "35", name: "Jawa Timur" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [111.1, -6.7],
            [112.0, -6.8],
            [113.5, -7.0],
            [114.4, -7.7],
            [114.1, -8.2],
            [112.7, -8.3],
            [111.4, -8.1],
            [111.0, -7.6],
            [111.1, -6.7],
          ],
        ],
      },
    },
    // 36 - Banten
    {
      type: "Feature",
      properties: { provinceId: "36", name: "Banten" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [105.1, -5.9],
            [106.1, -5.9],
            [106.5, -6.1],
            [106.7, -6.5],
            [106.5, -6.9],
            [105.9, -7.0],
            [105.2, -6.7],
            [105.0, -6.3],
            [105.1, -5.9],
          ],
        ],
      },
    },
    // 12 - Sumatera Utara
    {
      type: "Feature",
      properties: { provinceId: "12", name: "Sumatera Utara" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [97.0, 4.2],
            [98.5, 4.2],
            [100.1, 2.5],
            [100.3, 1.5],
            [99.5, 1.0],
            [98.5, 1.5],
            [97.5, 2.5],
            [97.0, 3.5],
            [97.0, 4.2],
          ],
        ],
      },
    },
    // 14 - Riau
    {
      type: "Feature",
      properties: { provinceId: "14", name: "Riau" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [100.1, 1.7],
            [101.5, 1.7],
            [103.0, 1.0],
            [103.4, 0.3],
            [102.5, -0.5],
            [101.2, -0.8],
            [100.1, 0.0],
            [100.0, 1.0],
            [100.1, 1.7],
          ],
        ],
      },
    },
    // 51 - Bali
    {
      type: "Feature",
      properties: { provinceId: "51", name: "Bali" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [114.4, -8.1],
            [115.0, -8.0],
            [115.7, -8.2],
            [115.7, -8.5],
            [115.4, -8.8],
            [114.9, -8.8],
            [114.4, -8.5],
            [114.4, -8.1],
          ],
        ],
      },
    },
    // 73 - Sulawesi Selatan
    {
      type: "Feature",
      properties: { provinceId: "73", name: "Sulawesi Selatan" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [119.3, -2.5],
            [120.3, -2.5],
            [120.8, -3.2],
            [120.6, -4.0],
            [120.4, -5.3],
            [119.8, -5.6],
            [119.3, -5.0],
            [119.4, -3.8],
            [119.3, -2.5],
          ],
        ],
      },
    },
  ],
};
