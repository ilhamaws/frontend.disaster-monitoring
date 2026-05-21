"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AlertTriangle, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  ImageUploader,
  type UploadedImage,
} from "@/components/shared/ImageUploader";
import { CoordinatePicker } from "@/components/maps/CoordinatePicker";
import { useCreateProgress } from "@/features/tickets/hooks/use-progress";
import { useTicket } from "@/features/tickets/hooks/use-tickets";
import { useReport } from "@/features/master-reports/hooks/use-reports";
import { useAuthStore } from "@/stores/auth-store";
import { validateGPS } from "@/lib/geo";
import type { Coordinates } from "@/types/common";

interface UploadProgressFormProps {
  ticketId: string;
}

async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.readAsDataURL(file);
  });
}

export function UploadProgressForm({ ticketId }: UploadProgressFormProps) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { data: ticket } = useTicket(ticketId);
  const { data: report } = useReport(ticket?.masterReportId ?? "");
  const createProgress = useCreateProgress();

  const [progress, setProgress] = useState(0);
  const [notes, setNotes] = useState("");
  const [photos, setPhotos] = useState<UploadedImage[]>([]);
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [gpsLoading, setGpsLoading] = useState(true);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [isOutsideRadius, setIsOutsideRadius] = useState(false);

  // Auto-capture GPS on page load
  useEffect(() => {
    if (!navigator.geolocation) {
      setGpsError("Geolocation tidak didukung oleh browser ini.");
      setGpsLoading(false);
      // Fallback to report coordinates
      if (report?.coordinates) {
        setCoordinates(report.coordinates);
      }
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoordinates({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setGpsLoading(false);
      },
      () => {
        setGpsError("Gagal mendapatkan lokasi. Menggunakan lokasi default.");
        setGpsLoading(false);
        // Fallback to report coordinates
        if (report?.coordinates) {
          setCoordinates(report.coordinates);
        }
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }, [report?.coordinates]);

  // Validate GPS against operation radius
  useEffect(() => {
    if (coordinates && report?.coordinates && report?.operationRadius) {
      const valid = validateGPS(
        coordinates,
        report.coordinates,
        report.operationRadius,
      );
      setIsOutsideRadius(!valid);
    }
  }, [coordinates, report?.coordinates, report?.operationRadius]);

  const handleProgressChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = Math.round(Number(e.target.value) / 5) * 5;
      setProgress(value);
    },
    [],
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user || !coordinates) {
      toast.error("Data lokasi belum tersedia.");
      return;
    }

    // Convert photos to base64 data URLs
    const photoBase64: string[] = [];
    for (const photo of photos) {
      if (photo.file) {
        const base64 = await fileToBase64(photo.file);
        photoBase64.push(base64);
      } else if (photo.preview) {
        photoBase64.push(photo.preview);
      }
    }

    createProgress.mutate(
      {
        input: {
          progress,
          notes,
          photos: photoBase64,
          coordinates,
        },
        ticketId,
        userId: user.id,
      },
      {
        onSuccess: () => {
          toast.success("Progress berhasil diupload");
          router.push(`/tickets/${ticketId}`);
        },
        onError: () => {
          toast.error("Gagal mengupload progress. Silakan coba lagi.");
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* GPS Warning */}
      {isOutsideRadius && (
        <div className="flex items-start gap-3 rounded-lg border border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/30 p-4">
          <AlertTriangle className="size-5 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-orange-800 dark:text-orange-300">
              Lokasi di luar radius operasi
            </p>
            <p className="text-xs text-orange-600 dark:text-orange-400 mt-0.5">
              Anda berada di luar area operasi laporan. Progress tetap dapat
              disubmit.
            </p>
          </div>
        </div>
      )}

      {/* Progress Slider */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-foreground">
          Progress ({progress}%)
        </label>
        <div className="px-1">
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={progress}
            onChange={handleProgressChange}
            className="w-full h-3 rounded-full appearance-none cursor-pointer bg-muted accent-blue-600
              [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-7 [&::-webkit-slider-thumb]:h-7 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:shadow-md
              [&::-moz-range-thumb]:w-7 [&::-moz-range-thumb]:h-7 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-blue-600 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:shadow-md"
          />
        </div>
        <div className="flex justify-between text-xs text-muted-foreground px-1">
          <span>0%</span>
          <span>25%</span>
          <span>50%</span>
          <span>75%</span>
          <span>100%</span>
        </div>
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <label
          htmlFor="progress-notes"
          className="block text-sm font-medium text-foreground"
        >
          Catatan
        </label>
        <Textarea
          id="progress-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Tambahkan catatan progress..."
          rows={3}
          className="text-base min-h-[80px]"
        />
      </div>

      {/* Photos */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-foreground">
          Foto Dokumentasi
        </label>
        <ImageUploader
          value={photos}
          onChange={setPhotos}
          maxFiles={5}
          maxSizeMB={2}
          enableCamera={true}
        />
      </div>

      {/* GPS Location */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-foreground">
          Lokasi GPS
        </label>
        {gpsLoading ? (
          <div className="flex items-center gap-2 p-4 rounded-lg border border-border bg-muted/50">
            <div className="size-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-muted-foreground">
              Mendapatkan lokasi...
            </span>
          </div>
        ) : gpsError ? (
          <div className="flex items-center gap-2 p-4 rounded-lg border border-border bg-muted/50">
            <MapPin className="size-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">{gpsError}</span>
          </div>
        ) : null}

        {coordinates && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <MapPin className="size-3.5" />
              <span>
                {coordinates.latitude.toFixed(6)},{" "}
                {coordinates.longitude.toFixed(6)}
              </span>
            </div>
            <div className="h-48 rounded-lg overflow-hidden border border-border">
              <CoordinatePicker
                value={coordinates}
                onChange={() => {}}
                radius={report?.operationRadius}
                center={report?.coordinates ?? coordinates}
                zoom={15}
                className="h-full w-full"
              />
            </div>
          </div>
        )}
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        disabled={createProgress.isPending || !coordinates}
        className="w-full h-14 text-base font-medium"
      >
        {createProgress.isPending ? "Mengupload..." : "Upload Progress"}
      </Button>
    </form>
  );
}
