"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Pencil, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { KanbanBoard } from "@/components/shared/KanbanBoard";
import { ReportInfo } from "@/features/master-reports/components/ReportInfo";
import { ReportMap } from "@/features/master-reports/components/ReportMap";
import { StatusTimeline } from "@/features/master-reports/components/StatusTimeline";
import { ProgressStats } from "@/features/master-reports/components/ProgressStats";
import { AttachmentGallery } from "@/features/master-reports/components/AttachmentGallery";
import { ReportAuditActivity } from "@/features/master-reports/components/ReportAuditActivity";
import { ReportActions } from "@/features/master-reports/components/ReportActions";
import { CreateTicketForm } from "@/features/tickets/components/CreateTicketForm";
import { useReport } from "@/features/master-reports/hooks/use-reports";
import {
  useTickets,
  useUpdateTicketStatus,
} from "@/features/tickets/hooks/use-tickets";
import { useAuthStore } from "@/stores/auth-store";
import type { TicketStatus } from "@/types/enums";
import * as userService from "@/services/user-service";

const TICKET_COLUMNS: TicketStatus[] = [
  "todo",
  "in_progress",
  "on_review",
  "revision",
  "done",
];

export default function ReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { data: report, isLoading: reportLoading } = useReport(id);
  const { data: tickets, isLoading: ticketsLoading } = useTickets(id);
  const updateTicketStatus = useUpdateTicketStatus();
  const [creatorName, setCreatorName] = useState<string>("");
  const [createTicketOpen, setCreateTicketOpen] = useState(false);
  const [ticketSearch, setTicketSearch] = useState("");
  const [assigneeFilter, setAssigneeFilter] = useState("");

  // Fetch creator name
  useEffect(() => {
    if (report?.createdBy) {
      userService
        .getById(report.createdBy)
        .then((u) => setCreatorName(u.name))
        .catch(() => setCreatorName(report.createdBy));
    }
  }, [report?.createdBy]);

  const isFieldOfficer = user?.role === "field_officer";
  const isMandor = user?.role === "mandor";
  const canCreateTicket =
    isMandor && (report?.status === "active" || report?.status === "reopened");
  const canEdit =
    user?.role === "admin" ||
    user?.role === "mandor" ||
    user?.role === "superadmin";

  // Get unique assignees from tickets for filter dropdown
  const uniqueAssignees = Array.from(
    new Set((tickets ?? []).map((t) => t.assigneeId)),
  );

  // Filter tickets client-side
  const filteredTickets = (tickets ?? []).filter((t) => {
    const matchesSearch = ticketSearch
      ? t.id.toLowerCase().includes(ticketSearch.toLowerCase())
      : true;
    const matchesAssignee = assigneeFilter
      ? t.assigneeId === assigneeFilter
      : true;
    return matchesSearch && matchesAssignee;
  });

  const handleTicketMove = (ticketId: string, newStatus: TicketStatus) => {
    if (!user) return;
    updateTicketStatus.mutate({
      id: ticketId,
      status: newStatus,
      userId: user.id,
      masterReportId: id,
    });
  };

  const handleTicketClick = (ticketId: string) => {
    router.push(`/tickets/${ticketId}`);
  };

  if (reportLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded bg-muted animate-pulse" />
          <div className="h-6 w-64 rounded bg-muted animate-pulse" />
        </div>
        <LoadingSkeleton variant="card" count={2} />
        <LoadingSkeleton variant="map" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="space-y-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/reports")}
          className="gap-1.5"
        >
          <ArrowLeft className="size-4" />
          Kembali
        </Button>
        <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-8 text-center">
          <p className="text-sm text-destructive">Laporan tidak ditemukan.</p>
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
            onClick={() => router.push("/reports")}
            className="gap-1.5 shrink-0"
          >
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">Kembali</span>
          </Button>
          <div className="min-w-0">
            <h1 className="text-xl font-semibold text-foreground truncate">
              {report.title}
            </h1>
          </div>
        </div>
        <StatusBadge status={report.status} variant="report" />
        {canEdit && (
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => toast.info("Fitur edit akan segera tersedia")}
          >
            <Pencil className="size-3.5" />
            Edit
          </Button>
        )}
      </div>

      {/* Info text */}
      <p className="text-sm text-muted-foreground">
        Laporan induk berisi detail bencana dan tiket-tiket tugas terkait.
      </p>

      {/* Report Actions */}
      <ReportActions reportId={id} currentStatus={report.status} />

      {/* Report Info */}
      <ReportInfo report={report} creatorName={creatorName} />

      {/* Map */}
      <ReportMap
        coordinates={report.coordinates}
        operationRadius={report.operationRadius}
        title={report.title}
      />

      {/* Kanban Board */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Tiket</h2>
          {canCreateTicket && (
            <Button
              size="sm"
              onClick={() => setCreateTicketOpen(true)}
              className="gap-1.5"
            >
              <Plus className="size-4" />
              Buat Tiket
            </Button>
          )}
        </div>

        {/* Kanban Filters */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center mb-3">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Cari kode tiket..."
              value={ticketSearch}
              onChange={(e) => setTicketSearch(e.target.value)}
              className="pl-9 h-9 text-sm"
            />
          </div>
          {uniqueAssignees.length > 0 && (
            <select
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground"
            >
              <option value="">Semua Petugas</option>
              {uniqueAssignees.map((assigneeId) => (
                <option key={assigneeId} value={assigneeId}>
                  {assigneeId}
                </option>
              ))}
            </select>
          )}
        </div>

        {ticketsLoading ? (
          <LoadingSkeleton variant="card" count={3} />
        ) : (
          <KanbanBoard
            tickets={filteredTickets}
            columns={TICKET_COLUMNS}
            onMove={handleTicketMove}
            onTicketClick={handleTicketClick}
            readonly={isFieldOfficer}
          />
        )}
      </div>

      {/* Create Ticket Dialog */}
      {canCreateTicket && (
        <CreateTicketForm
          masterReportId={id}
          open={createTicketOpen}
          onOpenChange={setCreateTicketOpen}
        />
      )}

      {/* Progress Stats */}
      <ProgressStats tickets={tickets ?? []} />

      {/* Status Timeline */}
      <StatusTimeline currentStatus={report.status} />

      {/* Attachment Gallery */}
      <AttachmentGallery
        mainImage={report.mainImage}
        supportingImages={report.supportingImages}
      />

      {/* Audit Activity */}
      <ReportAuditActivity reportId={id} />
    </div>
  );
}
