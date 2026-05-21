"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Circle,
  useMapEvents,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { LocateFixed } from "lucide-react";
import { toast } from "sonner";
import type { Coordinates } from "@/types/common";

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

interface CoordinatePickerInnerProps {
  value: Coordinates | null;
  onChange: (coords: Coordinates) => void;
  radius?: number;
  center?: Coordinates;
  zoom?: number;
  className?: string;
}

/**
 * Internal component that listens for map click events
 * and calls onChange with the new coordinates.
 */
function MapClickHandler({
  onChange,
}: {
  onChange: (coords: Coordinates) => void;
}) {
  useMapEvents({
    click(e) {
      onChange({
        latitude: e.latlng.lat,
        longitude: e.latlng.lng,
      });
    },
  });
  return null;
}

/**
 * Helper component that flies the map to the given coordinates.
 */
function FlyToLocation({ coords }: { coords: Coordinates | null }) {
  const map = useMap();
  useEffect(() => {
    if (coords) {
      map.flyTo([coords.latitude, coords.longitude], 15);
    }
  }, [coords, map]);
  return null;
}

export function CoordinatePickerInner({
  value,
  onChange,
  radius,
  center,
  zoom = 13,
  className,
}: CoordinatePickerInnerProps) {
  const markerRef = useRef<L.Marker | null>(null);
  const [locating, setLocating] = useState(false);

  // Default center: Jakarta, Indonesia
  const mapCenter = useMemo<[number, number]>(() => {
    if (center) return [center.latitude, center.longitude];
    return [-6.2, 106.8];
  }, [center]);

  const handleDragEnd = useCallback(() => {
    const marker = markerRef.current;
    if (marker) {
      const pos = marker.getLatLng();
      onChange({
        latitude: pos.lat,
        longitude: pos.lng,
      });
    }
  }, [onChange]);

  const handleLocateMe = useCallback(() => {
    if (!navigator.geolocation) {
      toast.error("Geolocation tidak didukung oleh browser Anda");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        onChange({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setLocating(false);
      },
      (error) => {
        setLocating(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            toast.error(
              "Izin lokasi ditolak. Aktifkan izin lokasi di browser.",
            );
            break;
          case error.POSITION_UNAVAILABLE:
            toast.error("Informasi lokasi tidak tersedia.");
            break;
          case error.TIMEOUT:
            toast.error("Permintaan lokasi timeout. Coba lagi.");
            break;
          default:
            toast.error("Gagal mendapatkan lokasi.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }, [onChange]);

  return (
    <div className={className}>
      <div className="relative">
        <MapContainer
          center={mapCenter}
          zoom={zoom}
          scrollWheelZoom={true}
          className="h-[300px] w-full rounded-lg z-0"
          style={{ height: "300px" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onChange={onChange} />
          <FlyToLocation coords={value} />

          {value && (
            <>
              <Marker
                position={[value.latitude, value.longitude]}
                draggable={true}
                ref={markerRef}
                eventHandlers={{ dragend: handleDragEnd }}
              />
              {radius && radius > 0 && (
                <Circle
                  center={[value.latitude, value.longitude]}
                  radius={radius}
                  pathOptions={{
                    color: "#3b82f6",
                    fillColor: "#3b82f6",
                    fillOpacity: 0.15,
                    weight: 2,
                  }}
                />
              )}
            </>
          )}
        </MapContainer>

        {/* Locate Me button */}
        <button
          type="button"
          onClick={handleLocateMe}
          disabled={locating}
          className="absolute top-3 right-3 z-[1000] flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 shadow-md border border-gray-200 hover:bg-gray-50 disabled:opacity-60 transition-colors"
          aria-label="Lokasi Saya"
        >
          <LocateFixed
            className={`size-4 ${locating ? "animate-pulse" : ""}`}
          />
          <span>{locating ? "Mencari..." : "Lokasi Saya"}</span>
        </button>
      </div>

      {/* Coordinate display */}
      <div className="mt-2 text-sm text-muted-foreground">
        {value ? (
          <p>
            Lat:{" "}
            <span className="font-medium text-foreground">
              {value.latitude.toFixed(6)}
            </span>
            , Lng:{" "}
            <span className="font-medium text-foreground">
              {value.longitude.toFixed(6)}
            </span>
          </p>
        ) : (
          <p className="italic">Klik pada peta untuk memilih lokasi</p>
        )}
      </div>
    </div>
  );
}
