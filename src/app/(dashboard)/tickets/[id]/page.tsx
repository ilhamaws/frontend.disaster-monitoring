"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Upload, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { TicketInfo } from "@/features/tickets/components/TicketInfo";
import { TicketActions } from "@/features/tickets/components/TicketActions";
import { ProgressHistory } from "@/features/tickets/components/ProgressHistory";
import { TicketActivityTimeline } from "@/features/tickets/components/TicketActivityTimeline";
import { useTicket } from "@/features/tickets/hooks/use-tickets";
import { useTicketProgress } from "@/features/tickets/hooks/use-progress";
import { useAuthStore } from "@/stores/auth-store";
import * as userService from "@/services/user-service";

export default function TicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { data: ticket, isLoading: ticketLoading } = useTicket(id);
  const { data: progressEntries, isLoading: progressLoading } =
    useTicketProgress(id);
  const [assigneeName, setAssigneeName] = useState<string>("...");

  // Resolve assignee name
  useEffect(() => {
    if (ticket?.assigneeId) {
      userService
        .getById(ticket.assigneeId)
        .then((u) => setAssigneeName(u.name))
        .catch(() => setAssigneeName(ticket.assigneeId));
    }
  }, [ticket?.assigneeId]);

  const isAssignedFieldOfficer =
    user?.role === "field_officer" && user?.id === ticket?.assigneeId;

  if (ticketLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded bg-muted animate-pulse" />
          <div className="h-6 w-64 rounded bg-muted animate-pulse" />
        </div>
        <LoadingSkeleton variant="card" count={2} />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="space-y-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="gap-1.5"
        >
          <ArrowLeft className="size-4" />
          Kembali
        </Button>
        <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-8 text-center">
          <p className="text-sm text-destructive">Tiket tidak ditemukan.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="gap-1.5 shrink-0"
          >
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">Kembali</span>
          </Button>
          <div className="min-w-0">
            <h1 className="text-xl font-semibold text-foreground truncate">
              {ticket.title}
            </h1>
          </div>
        </div>
        <StatusBadge status={ticket.status} variant="ticket" />
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() => toast.info("Fitur edit akan segera tersedia")}
        >
          <Pencil className="size-3.5" />
          Edit
        </Button>
      </div>

      {/* Info text */}
      <p className="text-sm text-muted-foreground">
        Tiket tugas yang merupakan bagian dari laporan induk.
      </p>

      {/* Ticket Actions */}
      <TicketActions
        ticketId={id}
        masterReportId={ticket.masterReportId}
        currentStatus={ticket.status}
      />

      {/* Ticket Info */}
      <TicketInfo ticket={ticket} assigneeName={assigneeName} />

      {/* Progress History */}
      <ProgressHistory
        progressEntries={progressEntries ?? []}
        isLoading={progressLoading}
      />

      {/* Activity Timeline */}
      <TicketActivityTimeline />

      {/* Upload Progress Button for assigned Field Officer */}
      {isAssignedFieldOfficer && ticket.status !== "done" && (
        <div className="sticky bottom-4">
          <Button
            onClick={() => router.push(`/tickets/${id}/progress`)}
            className="w-full gap-2 h-12 text-base"
          >
            <Upload className="size-5" />
            Upload Progress
          </Button>
        </div>
      )}
    </div>
  );
}
