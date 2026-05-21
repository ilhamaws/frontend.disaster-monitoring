"use client";

import { useCallback } from "react";
import { MapContainer, TileLayer, Marker, Popup, GeoJSON } from "react-leaflet";
import L from "leaflet";
import type { Layer, PathOptions } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { MasterReport } from "@/types";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { DISASTER_TYPE_ICONS } from "@/constants/ui";
import Link from "next/link";
import kabupatenGeoData from "@/data/maps/kabupaten.json";
import type { Feature, FeatureCollection, Geometry } from "geojson";

// Fix default marker icon issue with Leaflet + bundlers
const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = defaultIcon;

interface ProvinceMapInnerProps {
  reports: MasterReport[];
  center: { lat: number; lng: number };
  provinceId?: string;
}

interface KabupatenProperties {
  KDPPUM: string;
  KDPKAB: string;
  WADMKK: string;
  [key: string]: unknown;
}

const KABUPATEN_STYLE: PathOptions = {
  fillColor: "#e0f2fe",
  fillOpacity: 0.3,
  color: "#94a3b8",
  weight: 1,
  opacity: 0.7,
};

const KABUPATEN_HIGHLIGHT: Partial<PathOptions> = {
  fillOpacity: 0.5,
  weight: 2,
  color: "#475569",
};

export function ProvinceMapInner({
  reports,
  center,
  provinceId,
}: ProvinceMapInnerProps) {
  // Filter kabupaten features by province ID (KDPPUM matches provinceId)
  const filteredKabupaten = kabupatenGeoData.features.filter((feature) => {
    if (!provinceId) return false;
    const props = feature.properties as unknown as KabupatenProperties;
    return props?.KDPPUM === provinceId;
  });

  const kabupatenCollection: FeatureCollection<Geometry, KabupatenProperties> =
    {
      type: "FeatureCollection",
      features: filteredKabupaten as unknown as Feature<
        Geometry,
        KabupatenProperties
      >[],
    };

  const onEachKabupaten = useCallback((feature: Feature, layer: Layer) => {
    const props = feature.properties as unknown as KabupatenProperties;
    if (props?.WADMKK) {
      layer.bindTooltip(props.WADMKK, {
        sticky: true,
        direction: "top",
        offset: [0, -5],
        opacity: 0.9,
      });
    }
    layer.on({
      mouseover: (e) => {
        e.target.setStyle(KABUPATEN_HIGHLIGHT);
        e.target.bringToFront();
      },
      mouseout: (e) => {
        e.target.setStyle(KABUPATEN_STYLE);
      },
    });
  }, []);

  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={8}
      scrollWheelZoom={true}
      className="h-[350px] w-full rounded-lg z-0"
      style={{ height: "350px" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {filteredKabupaten.length > 0 && (
        <GeoJSON
          data={kabupatenCollection}
          style={() => KABUPATEN_STYLE}
          onEachFeature={onEachKabupaten}
        />
      )}
      {reports.map((report) => (
        <Marker
          key={report.id}
          position={[report.coordinates.latitude, report.coordinates.longitude]}
        >
          <Popup>
            <div className="space-y-1 min-w-[180px]">
              <p className="font-semibold text-sm">{report.title}</p>
              <p className="text-xs text-muted-foreground">
                {DISASTER_TYPE_ICONS[report.disasterType]?.label ??
                  report.disasterType}
              </p>
              <div className="py-1">
                <StatusBadge status={report.status} variant="report" />
              </div>
              <Link
                href={`/reports/${report.id}`}
                className="text-xs text-blue-600 hover:underline"
              >
                Lihat Detail →
              </Link>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
