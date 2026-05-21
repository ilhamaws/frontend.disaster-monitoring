"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MapContainer, TileLayer, GeoJSON, useMap } from "react-leaflet";
import type { Layer, LeafletEvent, PathOptions } from "leaflet";
import "leaflet/dist/leaflet.css";
import { useHeatmapData } from "@/features/dashboard/hooks/use-dashboard";
import provinceGeoData from "@/data/maps/province.json";
import { PROVINCE_CENTERS } from "@/data/indonesia-provinces-geo";
import type { ProvinceHeatmapData } from "@/types/dashboard";
import type {
  Feature,
  FeatureCollection,
  MultiPolygon,
  Polygon,
} from "geojson";
import { Search } from "lucide-react";

interface ProvinceGeoProperties {
  KODE_PROV: string;
  PROVINSI: string;
}

/**
 * Get choropleth fill color based on disaster intensity (0-1 normalized).
 * Light yellow (low) → orange → dark red (high). Light blue for no data.
 */
function getColor(intensity: number): string {
  if (intensity === 0) return "#dbeafe"; // blue-100
  if (intensity <= 0.2) return "#fef3c7"; // amber-100
  if (intensity <= 0.4) return "#fde68a"; // amber-200
  if (intensity <= 0.6) return "#f59e0b"; // amber-500
  if (intensity <= 0.8) return "#ea580c"; // orange-600
  return "#dc2626"; // red-600
}

/**
 * Default style for provinces with no disaster data.
 */
const DEFAULT_STYLE: PathOptions = {
  fillColor: "#dbeafe",
  fillOpacity: 0.5,
  color: "#9ca3af",
  weight: 1,
  opacity: 0.8,
};

/**
 * Highlight style applied on hover.
 */
const HIGHLIGHT_STYLE: Partial<PathOptions> = {
  fillOpacity: 0.85,
  weight: 3,
  color: "#1f2937",
  opacity: 1,
};

/**
 * Legend color entries for the choropleth scale.
 */
const LEGEND_ITEMS = [
  { color: "#dbeafe", label: "Tidak ada kasus" },
  { color: "#fef3c7", label: "Rendah" },
  { color: "#fde68a", label: "Sedang" },
  { color: "#f59e0b", label: "Tinggi" },
  { color: "#ea580c", label: "Sangat Tinggi" },
  { color: "#dc2626", label: "Kritis" },
];

/**
 * Helper component that flies the map to a target province.
 */
function FlyToProvince({
  target,
}: {
  target: { lat: number; lng: number } | null;
}) {
  const map = useMap();
  const prevTarget = useRef<{ lat: number; lng: number } | null>(null);

  if (target && target !== prevTarget.current) {
    prevTarget.current = target;
    map.flyTo([target.lat, target.lng], 7);
  }

  return null;
}

export function IndonesiaHeatmapInner() {
  const router = useRouter();
  const { data: heatmapData = [] } = useHeatmapData();
  const geoJsonRef = useRef<L.GeoJSON | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [flyTarget, setFlyTarget] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  // Province search suggestions
  const provinceSuggestions = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const term = searchQuery.toLowerCase();
    return Object.entries(PROVINCE_CENTERS)
      .filter(([, data]) => data.name.toLowerCase().includes(term))
      .map(([id, data]) => ({ id, ...data }))
      .slice(0, 8);
  }, [searchQuery]);

  // Build a lookup map: provinceId → heatmap data
  const dataMap = useMemo(() => {
    const map = new Map<string, ProvinceHeatmapData>();
    for (const item of heatmapData) {
      map.set(item.provinceId, item);
    }
    return map;
  }, [heatmapData]);

  // Style function for each GeoJSON feature
  const styleFeature = useCallback(
    (feature: Feature | undefined): PathOptions => {
      if (!feature || !feature.properties) return DEFAULT_STYLE;
      const props = feature.properties as ProvinceGeoProperties;
      const provinceId = props.KODE_PROV;
      const data = dataMap.get(provinceId);

      if (!data) return DEFAULT_STYLE;

      return {
        fillColor: getColor(data.intensity),
        fillOpacity: 0.65,
        color: "#6b7280",
        weight: 1.5,
        opacity: 0.9,
      };
    },
    [dataMap],
  );

  // Event handlers for each feature (hover + click)
  const onEachFeature = useCallback(
    (feature: Feature, layer: Layer) => {
      const props = feature.properties as ProvinceGeoProperties;
      const provinceId = props.KODE_PROV;
      const provinceName = props.PROVINSI;
      const data = dataMap.get(provinceId);

      // Tooltip content
      const disasterCount = data?.disasterCount ?? 0;
      const tooltipContent = `
        <div style="font-size: 13px; line-height: 1.6; padding: 2px 0;">
          <strong style="font-size: 14px;">${provinceName}</strong><br/>
          <span style="color: #6b7280;">Jumlah Bencana:</span> <strong>${disasterCount}</strong>
        </div>
      `;

      layer.bindTooltip(tooltipContent, {
        sticky: true,
        direction: "top",
        offset: [0, -10],
        opacity: 0.95,
      });

      layer.on({
        mouseover: (e: LeafletEvent) => {
          const target = e.target;
          target.setStyle(HIGHLIGHT_STYLE);
          target.bringToFront();
        },
        mouseout: (e: LeafletEvent) => {
          const target = e.target;
          const computedStyle = styleFeature(feature);
          target.setStyle(computedStyle);
        },
        click: () => {
          router.push(`/dashboard/province/${provinceId}`);
        },
      });
    },
    [dataMap, router, styleFeature],
  );

  return (
    <div className="relative">
      <MapContainer
        center={[-2.5, 118]}
        zoom={5}
        scrollWheelZoom={true}
        className="h-[400px] w-full rounded-lg z-0"
        style={{ height: "400px" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <GeoJSON
          ref={geoJsonRef}
          key={JSON.stringify(heatmapData.map((d) => d.provinceId))}
          data={
            provinceGeoData as unknown as FeatureCollection<
              Polygon | MultiPolygon,
              ProvinceGeoProperties
            >
          }
          style={styleFeature}
          onEachFeature={onEachFeature}
        />
        <FlyToProvince target={flyTarget} />
      </MapContainer>

      {/* Province Search Overlay */}
      <div className="absolute top-3 left-3 z-[1000] w-56">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-gray-400" />
          <input
            type="text"
            placeholder="Cari provinsi..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            className="w-full rounded-md border border-gray-200 bg-white pl-8 pr-3 py-1.5 text-xs shadow-md focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
        </div>
        {showSuggestions && provinceSuggestions.length > 0 && (
          <div className="mt-1 rounded-md border border-gray-200 bg-white shadow-lg max-h-48 overflow-y-auto">
            {provinceSuggestions.map((prov) => (
              <button
                key={prov.id}
                type="button"
                className="w-full text-left px-3 py-1.5 text-xs hover:bg-blue-50 transition-colors"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setFlyTarget({ lat: prov.lat, lng: prov.lng });
                  setSearchQuery(prov.name);
                  setShowSuggestions(false);
                }}
              >
                {prov.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 right-4 z-[1000] bg-white/95 dark:bg-gray-800/95 rounded-lg shadow-md p-3 text-xs">
        <p className="font-semibold mb-1.5 text-gray-700 dark:text-gray-200">
          Intensitas Bencana
        </p>
        <div className="space-y-1">
          {LEGEND_ITEMS.map((item) => (
            <div key={item.color} className="flex items-center gap-2">
              <span
                className="inline-block w-4 h-3 rounded-sm border border-gray-300"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-gray-600 dark:text-gray-300">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
