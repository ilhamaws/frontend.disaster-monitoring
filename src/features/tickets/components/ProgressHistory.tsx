"use client";

import { useEffect, useState } from "react";
import { MapPin, CheckCircle, XCircle, X } from "lucide-react";
import type { TicketProgress } from "@/types";
import * as userService from "@/services/user-service";

interface ProgressHistoryProps {
  progressEntries: TicketProgress[];
  isLoading: boolean;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ProgressEntry({ entry }: { entry: TicketProgress }) {
  const [submitterName, setSubmitterName] = useState<string>("...");
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  useEffect(() => {
    userService
      .getById(entry.createdBy)
      .then((u) => setSubmitterName(u.name))
      .catch(() => setSubmitterName(entry.createdBy));
  }, [entry.createdBy]);

  return (
    <>
      <div className="rounded-lg border border-border bg-card p-4 space-y-3">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-2 rounded-full bg-blue-500" />
              <span className="text-sm font-semibold text-foreground">
                {entry.progress}%
              </span>
            </div>
            <span className="text-xs text-muted-foreground">
              oleh {submitterName}
            </span>
          </div>
          <span className="text-xs text-muted-foreground shrink-0">
            {formatDate(entry.createdAt)}
          </span>
        </div>

        {/* Notes */}
        {entry.notes && (
          <p className="text-sm text-foreground whitespace-pre-wrap">
            {entry.notes}
          </p>
        )}

        {/* Photos */}
        {entry.photos.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {entry.photos.map((photo, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setLightboxImage(photo)}
                className="aspect-square rounded-md overflow-hidden border border-border bg-muted hover:ring-2 hover:ring-blue-300 transition-all"
              >
                <img
                  src={photo}
                  alt={`Progress foto ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* GPS indicator */}
        <div className="flex items-center gap-1.5 text-xs">
          <MapPin className="size-3.5 text-muted-foreground" />
          {entry.gpsValid ? (
            <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
              <CheckCircle className="size-3" />
              GPS valid
            </span>
          ) : (
            <span className="flex items-center gap-1 text-orange-600 dark:text-orange-400">
              <XCircle className="size-3" />
              GPS di luar radius
            </span>
          )}
        </div>
      </div>

      {/* Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau gambar"
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            className="absolute top-4 right-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 transition-colors"
            aria-label="Tutup"
          >
            <X className="size-6" />
          </button>
          <img
            src={lightboxImage}
            alt="Pratinjau foto progress"
            className="max-h-[85vh] max-w-[90vw] rounded-lg object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}

export function ProgressHistory({
  progressEntries,
  isLoading,
}: ProgressHistoryProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-foreground">
          Riwayat Progress
        </h2>
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="rounded-lg border border-border bg-card p-4 space-y-3"
          >
            <div className="h-4 w-1/3 rounded bg-muted animate-pulse" />
            <div className="h-3 w-full rounded bg-muted animate-pulse" />
            <div className="h-3 w-2/3 rounded bg-muted animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-foreground">
        Riwayat Progress
      </h2>

      {progressEntries.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-6 text-center">
          <p className="text-sm text-muted-foreground">Belum ada progress</p>
        </div>
      ) : (
        <div className="space-y-3">
          {progressEntries.map((entry) => (
            <ProgressEntry key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  );
}
