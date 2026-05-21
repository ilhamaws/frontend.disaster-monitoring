"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { MasterReport } from "@/types";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { DISASTER_TYPE_ICONS } from "@/constants/ui";
import Link from "next/link";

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

interface ReportMapViewInnerProps {
  reports: MasterReport[];
}

export function ReportMapViewInner({ reports }: ReportMapViewInnerProps) {
  // Center on Indonesia
  const indonesiaCenter: [number, number] = [-2.5, 118.0];

  return (
    <MapContainer
      center={indonesiaCenter}
      zoom={5}
      scrollWheelZoom={true}
      className="h-[500px] w-full rounded-lg z-0"
      style={{ height: "500px" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {reports.map((report) => (
        <Marker
          key={report.id}
          position={[report.coordinates.latitude, report.coordinates.longitude]}
        >
          <Popup>
            <div className="space-y-1 min-w-[200px]">
              <p className="font-semibold text-sm">{report.title}</p>
              <p className="text-xs text-muted-foreground">
                {DISASTER_TYPE_ICONS[report.disasterType]?.label ??
                  report.disasterType}
              </p>
              <p className="text-xs text-muted-foreground">
                {report.province}, {report.city}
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
