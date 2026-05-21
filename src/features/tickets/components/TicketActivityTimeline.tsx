"use client";

import { Clock } from "lucide-react";

export function TicketActivityTimeline() {
  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-foreground">
        Riwayat Perubahan
      </h2>
      <p className="text-xs text-muted-foreground">
        Catatan perubahan status dan data pada tiket ini
      </p>
      <div className="rounded-lg border border-border bg-card p-6 text-center">
        <Clock className="mx-auto size-8 text-muted-foreground/50 mb-2" />
        <p className="text-sm text-muted-foreground">
          Riwayat perubahan akan ditampilkan di sini
        </p>
      </div>
    </div>
  );
}
