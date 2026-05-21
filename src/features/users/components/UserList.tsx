"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/DataTable";
import type { User } from "@/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface UserListProps {
  users: User[];
  loading?: boolean;
  onRowClick?: (user: User) => void;
}

const roleColors: Record<string, string> = {
  superadmin:
    "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  admin: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  mandor:
    "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  field_officer:
    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
};

const roleLabels: Record<string, string> = {
  superadmin: "Superadmin",
  admin: "Admin",
  mandor: "Mandor",
  field_officer: "Field Officer",
};

const columns: ColumnDef<User, unknown>[] = [
  {
    accessorKey: "name",
    header: "Nama",
    cell: ({ row }) => (
      <span className="font-semibold text-foreground">{row.original.name}</span>
    ),
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => (
      <span className="text-muted-foreground">{row.original.email}</span>
    ),
  },
  {
    accessorKey: "role",
    header: "Role",
    cell: ({ row }) => (
      <Badge
        variant="secondary"
        className={cn("text-xs font-medium", roleColors[row.original.role])}
      >
        {roleLabels[row.original.role] ?? row.original.role}
      </Badge>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const isActive = row.original.status === "active";
      return (
        <Badge
          variant="secondary"
          className={cn(
            "text-xs font-medium",
            isActive
              ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
              : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
          )}
        >
          {isActive ? "Aktif" : "Nonaktif"}
        </Badge>
      );
    },
  },
  {
    accessorKey: "createdAt",
    header: "Tanggal Dibuat",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {new Date(row.original.createdAt).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })}
      </span>
    ),
  },
];

export function UserList({ users, loading, onRowClick }: UserListProps) {
  return (
    <DataTable
      columns={columns}
      data={users}
      pageSize={10}
      searchable
      searchPlaceholder="Cari nama atau email..."
      onRowClick={onRowClick}
      loading={loading}
    />
  );
}
