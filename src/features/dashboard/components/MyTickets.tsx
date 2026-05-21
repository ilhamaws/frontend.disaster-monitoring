"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PRIORITY_COLORS } from "@/constants/ui";
import { useAuthStore } from "@/stores/auth-store";
import { getItem } from "@/lib/storage";
import { STORAGE_KEYS } from "@/services/init-service";
import type { Ticket, MasterReport } from "@/types";
import { cn } from "@/lib/utils";

export function MyTickets() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const { myTickets, reportMap } = useMemo(() => {
    if (!user) return { myTickets: [], reportMap: new Map<string, string>() };

    const allTickets = getItem<Ticket[]>(STORAGE_KEYS.TICKETS) ?? [];
    const allReports =
      getItem<MasterReport[]>(STORAGE_KEYS.MASTER_REPORTS) ?? [];

    const rMap = new Map<string, string>();
    for (const r of allReports) {
      rMap.set(r.id, r.title);
    }

    const filtered = allTickets
      .filter((t) => t.assigneeId === user.id)
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      )
      .slice(0, 5);

    return { myTickets: filtered, reportMap: rMap };
  }, [user]);

  // Only show for field_officer
  if (!user || user.role !== "field_officer") return null;
  if (myTickets.length === 0) return null;

  const totalCount = (() => {
    const allTickets = getItem<Ticket[]>(STORAGE_KEYS.TICKETS) ?? [];
    return allTickets.filter((t) => t.assigneeId === user.id).length;
  })();

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CardTitle className="text-base">Tiket Saya</CardTitle>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-100 px-1.5 text-xs font-semibold text-blue-700">
              {totalCount}
            </span>
          </div>
          <Link
            href="/reports"
            className="text-xs text-blue-600 hover:text-blue-700 hover:underline"
          >
            Lihat Semua
          </Link>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          {myTickets.map((ticket) => {
            const priorityColor = PRIORITY_COLORS[ticket.priority];
            const reportTitle = reportMap.get(ticket.masterReportId) ?? "";

            return (
              <button
                key={ticket.id}
                type="button"
                onClick={() => router.push(`/tickets/${ticket.id}`)}
                className="w-full text-left rounded-lg border border-border bg-card p-3 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground truncate">
                      {ticket.title}
                    </p>
                    {reportTitle && (
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {reportTitle}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className="inline-block h-2 w-2 rounded-full"
                      style={{
                        backgroundColor:
                          ticket.priority === "low"
                            ? "#3b82f6"
                            : ticket.priority === "medium"
                              ? "#eab308"
                              : ticket.priority === "high"
                                ? "#f97316"
                                : "#ef4444",
                      }}
                    />
                    <StatusBadge status={ticket.status} variant="ticket" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
