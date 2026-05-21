"use client";

import { cn } from "@/lib/utils";

interface LoadingSkeletonProps {
  variant: "card" | "table" | "map";
  count?: number;
  className?: string;
}

function CardSkeleton() {
  return (
    <div className="rounded-lg border border-border bg-card p-4 space-y-3">
      <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
      <div className="h-3 w-full rounded bg-muted animate-pulse" />
      <div className="h-3 w-5/6 rounded bg-muted animate-pulse" />
      <div className="h-3 w-2/3 rounded bg-muted animate-pulse" />
    </div>
  );
}

function TableSkeleton({ count }: { count: number }) {
  return (
    <div className="space-y-2">
      {/* Header */}
      <div className="flex gap-4 py-2">
        <div className="h-4 w-1/4 rounded bg-muted animate-pulse" />
        <div className="h-4 w-1/4 rounded bg-muted animate-pulse" />
        <div className="h-4 w-1/4 rounded bg-muted animate-pulse" />
        <div className="h-4 w-1/4 rounded bg-muted animate-pulse" />
      </div>
      {/* Rows */}
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex gap-4 py-3 border-t border-border">
          <div className="h-3 w-1/4 rounded bg-muted animate-pulse" />
          <div className="h-3 w-1/4 rounded bg-muted animate-pulse" />
          <div className="h-3 w-1/4 rounded bg-muted animate-pulse" />
          <div className="h-3 w-1/4 rounded bg-muted animate-pulse" />
        </div>
      ))}
    </div>
  );
}

function MapSkeleton() {
  return (
    <div className="w-full h-64 rounded-lg bg-muted animate-pulse flex items-center justify-center">
      <svg
        className="w-10 h-10 text-muted-foreground/40"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
        />
      </svg>
    </div>
  );
}

export function LoadingSkeleton({
  variant,
  count = 3,
  className,
}: LoadingSkeletonProps) {
  return (
    <div className={cn("w-full", className)}>
      {variant === "card" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: count }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      )}
      {variant === "table" && <TableSkeleton count={count} />}
      {variant === "map" && <MapSkeleton />}
    </div>
  );
}
