"use client";

import { useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  getFilteredRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { useIsMobile } from "@/hooks/useMediaQuery";
import {
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";

interface DataTableProps<T> {
  columns: ColumnDef<T, unknown>[];
  data: T[];
  pageSize?: number;
  searchable?: boolean;
  searchPlaceholder?: string;
  onRowClick?: (row: T) => void;
  loading?: boolean;
  totalItems?: number;
  currentPage?: number;
  onPageChange?: (page: number) => void;
}

export function DataTable<T>({
  columns,
  data,
  pageSize = 10,
  searchable = false,
  searchPlaceholder = "Cari...",
  onRowClick,
  loading = false,
  totalItems,
  currentPage,
  onPageChange,
}: DataTableProps<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const isMobile = useIsMobile();

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      globalFilter,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    initialState: {
      pagination: {
        pageSize,
      },
    },
  });

  if (loading) {
    return <LoadingSkeleton variant="table" count={pageSize} />;
  }

  const rows = table.getRowModel().rows;
  const totalRowCount = totalItems ?? table.getFilteredRowModel().rows.length;
  const currentPageIndex = currentPage
    ? currentPage - 1
    : table.getState().pagination.pageIndex;
  const currentPageSize = table.getState().pagination.pageSize;
  const startItem = currentPageIndex * currentPageSize + 1;
  const endItem = Math.min(
    (currentPageIndex + 1) * currentPageSize,
    totalRowCount,
  );

  const canPreviousPage = currentPage
    ? currentPage > 1
    : table.getCanPreviousPage();
  const canNextPage = currentPage
    ? endItem < totalRowCount
    : table.getCanNextPage();

  const handlePreviousPage = () => {
    if (onPageChange && currentPage) {
      onPageChange(currentPage - 1);
    } else {
      table.previousPage();
    }
  };

  const handleNextPage = () => {
    if (onPageChange && currentPage) {
      onPageChange(currentPage + 1);
    } else {
      table.nextPage();
    }
  };

  return (
    <div className="w-full space-y-4">
      {searchable && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder={searchPlaceholder}
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="pl-9"
          />
        </div>
      )}

      {isMobile ? (
        <MobileCardView
          rows={rows}
          columns={columns}
          table={table}
          onRowClick={onRowClick}
        />
      ) : (
        <DesktopTableView
          table={table}
          sorting={sorting}
          onRowClick={onRowClick}
        />
      )}

      {totalRowCount > 0 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-sm text-muted-foreground">
            Menampilkan {startItem}-{endItem} dari {totalRowCount}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePreviousPage}
              disabled={!canPreviousPage}
            >
              <ChevronLeft className="size-4" />
              <span className="sr-only">Sebelumnya</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleNextPage}
              disabled={!canNextPage}
            >
              <ChevronRight className="size-4" />
              <span className="sr-only">Selanjutnya</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

// Desktop table view
function DesktopTableView<T>({
  table,
  sorting,
  onRowClick,
}: {
  table: ReturnType<typeof useReactTable<T>>;
  sorting: SortingState;
  onRowClick?: (row: T) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr
              key={headerGroup.id}
              className="border-b border-border bg-muted/50"
            >
              {headerGroup.headers.map((header) => {
                const isSorted = header.column.getIsSorted();
                const canSort = header.column.getCanSort();

                return (
                  <th
                    key={header.id}
                    className={`px-4 py-3 text-left font-medium text-muted-foreground ${
                      canSort ? "cursor-pointer select-none" : ""
                    }`}
                    onClick={
                      canSort
                        ? header.column.getToggleSortingHandler()
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-1">
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                      {canSort && (
                        <span className="inline-flex flex-col">
                          <ChevronUp
                            className={`size-3 ${
                              isSorted === "asc"
                                ? "text-foreground"
                                : "text-muted-foreground/40"
                            }`}
                          />
                          <ChevronDown
                            className={`size-3 -mt-1 ${
                              isSorted === "desc"
                                ? "text-foreground"
                                : "text-muted-foreground/40"
                            }`}
                          />
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.length === 0 ? (
            <tr>
              <td
                colSpan={table.getAllColumns().length}
                className="px-4 py-8 text-center text-muted-foreground"
              >
                Tidak ada data
              </td>
            </tr>
          ) : (
            table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className={`border-b border-border last:border-b-0 transition-colors hover:bg-muted/30 ${
                  onRowClick ? "cursor-pointer" : ""
                }`}
                onClick={() => onRowClick?.(row.original)}
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

// Mobile card view
function MobileCardView<T>({
  rows,
  columns,
  table,
  onRowClick,
}: {
  rows: ReturnType<typeof useReactTable<T>>["getRowModel"] extends () => infer R
    ? R extends { rows: infer Rows }
      ? Rows
      : never
    : never;
  columns: ColumnDef<T, unknown>[];
  table: ReturnType<typeof useReactTable<T>>;
  onRowClick?: (row: T) => void;
}) {
  return (
    <div className="space-y-3">
      {rows.length === 0 ? (
        <div className="rounded-lg border border-border p-6 text-center text-muted-foreground">
          Tidak ada data
        </div>
      ) : (
        rows.map((row) => (
          <div
            key={row.id}
            className={`rounded-lg border border-border p-4 space-y-2 transition-colors hover:bg-muted/30 ${
              onRowClick ? "cursor-pointer" : ""
            }`}
            onClick={() => onRowClick?.(row.original)}
          >
            {row.getVisibleCells().map((cell) => {
              const header = cell.column.columnDef.header;
              const headerLabel =
                typeof header === "string" ? header : cell.column.id;

              return (
                <div key={cell.id} className="flex justify-between gap-2">
                  <span className="text-sm text-muted-foreground shrink-0">
                    {headerLabel}
                  </span>
                  <span className="text-sm text-right">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </span>
                </div>
              );
            })}
          </div>
        ))
      )}
    </div>
  );
}
