"use client";

import Link from "next/link";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PRIORITY_COLORS } from "@/constants/ui";
import type { Ticket } from "@/types";
import { cn } from "@/lib/utils";

interface TicketInfoProps {
  ticket: Ticket;
  assigneeName: string;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function TicketInfo({ ticket, assigneeName }: TicketInfoProps) {
  const priorityColor = PRIORITY_COLORS[ticket.priority];

  return (
    <div className="rounded-lg border border-border bg-card p-5 space-y-4">
      <h2 className="text-lg font-semibold text-foreground">Informasi Tiket</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Title */}
        <div className="sm:col-span-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Judul
          </p>
          <p className="mt-1 text-sm text-foreground">{ticket.title}</p>
        </div>

        {/* Description */}
        <div className="sm:col-span-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Deskripsi
          </p>
          <p className="mt-1 text-sm text-foreground whitespace-pre-wrap">
            {ticket.description}
          </p>
        </div>

        {/* Assignee */}
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Petugas
          </p>
          <p className="mt-1 text-sm text-foreground">{assigneeName}</p>
        </div>

        {/* Status */}
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Status
          </p>
          <div className="mt-1">
            <StatusBadge status={ticket.status} variant="ticket" />
          </div>
        </div>

        {/* Priority */}
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Prioritas
          </p>
          <div className="mt-1">
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                priorityColor.bg,
                priorityColor.text,
              )}
            >
              {priorityColor.label}
            </span>
          </div>
        </div>

        {/* Progress */}
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Progress
          </p>
          <div className="mt-1 flex items-center gap-2">
            <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-500 transition-all"
                style={{ width: `${ticket.progress}%` }}
              />
            </div>
            <span className="text-xs font-medium text-foreground">
              {ticket.progress}%
            </span>
          </div>
        </div>

        {/* Estimated Cost */}
        {ticket.estimatedCost != null && (
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Estimasi Biaya
            </p>
            <p className="mt-1 text-sm text-foreground">
              {formatCurrency(ticket.estimatedCost)}
            </p>
          </div>
        )}

        {/* Due Date */}
        {ticket.dueDate && (
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Tenggat Waktu
            </p>
            <p className="mt-1 text-sm text-foreground">
              {formatDate(ticket.dueDate)}
            </p>
          </div>
        )}

        {/* Parent Report Link */}
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Laporan Induk
          </p>
          <Link
            href={`/reports/${ticket.masterReportId}`}
            className="mt-1 inline-flex text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 underline underline-offset-2"
          >
            Lihat Laporan
          </Link>
        </div>
      </div>
    </div>
  );
}
