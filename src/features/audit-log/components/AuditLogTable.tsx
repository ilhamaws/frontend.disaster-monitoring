"use client";

import { useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/DataTable";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { AuditLogEntry } from "@/types";
import type { AuditAction } from "@/types/enums";
import { cn } from "@/lib/utils";

interface AuditLogTableProps {
  data: AuditLogEntry[];
  loading?: boolean;
  totalItems?: number;
  currentPage?: number;
  onPageChange?: (page: number) => void;
}

const actionColors: Record<AuditAction, string> = {
  create:
    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  update: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  delete: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  approval:
    "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  status_change:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  login: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
  logout: "bg-gray-100 text-gray-600 dark:bg-gray-900/30 dark:text-gray-400",
};

const actionLabels: Record<AuditAction, string> = {
  create: "Create",
  update: "Update",
  delete: "Delete",
  approval: "Approval",
  status_change: "Status Change",
  login: "Login",
  logout: "Logout",
};

const entityTypeLabels: Record<string, string> = {
  master_report: "Laporan",
  ticket: "Tiket",
  ticket_progress: "Progress",
  user: "Pengguna",
};

export function AuditLogTable({
  data,
  loading,
  totalItems,
  currentPage,
  onPageChange,
}: AuditLogTableProps) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const toggleRow = (id: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const columns: ColumnDef<AuditLogEntry, unknown>[] = [
    {
      id: "expand",
      header: "",
      cell: ({ row }) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleRow(row.original.id);
          }}
          className="p-1 rounded hover:bg-muted transition-colors"
          aria-label="Toggle details"
        >
          {expandedRows.has(row.original.id) ? (
            <ChevronDown className="size-4" />
          ) : (
            <ChevronRight className="size-4" />
          )}
        </button>
      ),
      size: 40,
    },
    {
      accessorKey: "timestamp",
      header: "Waktu",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground whitespace-nowrap">
          {new Date(row.original.timestamp).toLocaleString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      ),
    },
    {
      accessorKey: "userName",
      header: "Pengguna",
      cell: ({ row }) => (
        <span className="font-medium text-foreground">
          {row.original.userName}
        </span>
      ),
    },
    {
      accessorKey: "action",
      header: "Aksi",
      cell: ({ row }) => (
        <Badge
          variant="secondary"
          className={cn(
            "text-xs font-medium",
            actionColors[row.original.action],
          )}
        >
          {actionLabels[row.original.action] ?? row.original.action}
        </Badge>
      ),
    },
    {
      accessorKey: "entityType",
      header: "Tipe Entitas",
      cell: ({ row }) => (
        <span className="text-sm">
          {entityTypeLabels[row.original.entityType] ?? row.original.entityType}
        </span>
      ),
    },
    {
      accessorKey: "entityName",
      header: "Nama Entitas",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground truncate max-w-[200px] block">
          {row.original.entityName}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-0">
      <DataTable
        columns={columns}
        data={data}
        pageSize={20}
        loading={loading}
        totalItems={totalItems}
        currentPage={currentPage}
        onPageChange={onPageChange}
        onRowClick={(row) => toggleRow(row.id)}
      />

      {/* Expanded details rendered below the table */}
      {data
        .filter((entry) => expandedRows.has(entry.id))
        .map((entry) => (
          <div
            key={`detail-${entry.id}`}
            className="border border-t-0 border-border rounded-b-lg p-4 bg-muted/20 mb-2"
          >
            <div className="text-xs font-medium text-muted-foreground mb-2">
              Detail — {entry.entityName}
            </div>
            <pre className="text-xs bg-muted/50 rounded-md p-3 overflow-x-auto whitespace-pre-wrap break-all">
              {JSON.stringify(
                {
                  details: entry.details,
                  ...(entry.previousValue && {
                    previousValue: entry.previousValue,
                  }),
                  ...(entry.newValue && { newValue: entry.newValue }),
                },
                null,
                2,
              )}
            </pre>
          </div>
        ))}
    </div>
  );
}
