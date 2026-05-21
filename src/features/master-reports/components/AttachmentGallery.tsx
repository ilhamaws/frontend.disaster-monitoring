"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImageIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface AttachmentGalleryProps {
  mainImage: string;
  supportingImages: string[];
}

export function AttachmentGallery({
  mainImage,
  supportingImages,
}: AttachmentGalleryProps) {
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const allImages = [mainImage, ...supportingImages].filter(
    (img) => img && img.trim() !== "",
  );

  const hasImages = allImages.length > 0;

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Lampiran</CardTitle>
        </CardHeader>
        <CardContent>
          {!hasImages ? (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <ImageIcon className="size-10 mb-2 opacity-40" />
              <p className="text-sm">Belum ada lampiran</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {allImages.map((image, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setLightboxImage(image)}
                  className="group relative aspect-square overflow-hidden rounded-lg border bg-muted hover:ring-2 hover:ring-blue-300 transition-all"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image}
                    alt={`Lampiran ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                  {index === 0 && (
                    <span className="absolute top-1 left-1 rounded bg-blue-500 px-1.5 py-0.5 text-[10px] font-medium text-white">
                      Utama
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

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
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightboxImage}
            alt="Pratinjau lampiran"
            className="max-h-[85vh] max-w-[90vw] rounded-lg object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
