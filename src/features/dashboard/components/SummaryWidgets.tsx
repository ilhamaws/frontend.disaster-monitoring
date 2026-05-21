"use client";

import { AlertTriangle, Ticket, CheckCircle, Banknote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useDashboardSummary } from "@/features/dashboard/hooks/use-dashboard";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

interface WidgetCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  bgColor: string;
  iconColor: string;
}

function WidgetCard({
  icon,
  label,
  value,
  bgColor,
  iconColor,
}: WidgetCardProps) {
  return (
    <Card className="relative overflow-hidden">
      <CardContent className="flex items-center gap-4 p-4">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${bgColor}`}
        >
          <div className={iconColor}>{icon}</div>
        </div>
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground truncate">{label}</p>
          <p className="text-2xl font-semibold tracking-tight">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function SummaryWidgets() {
  const { data, isLoading, isError } = useDashboardSummary();

  if (isLoading) {
    return (
      <LoadingSkeleton
        variant="card"
        count={4}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      />
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-4 text-sm text-destructive">
        Gagal memuat data ringkasan dashboard.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <WidgetCard
        icon={<AlertTriangle className="h-5 w-5" />}
        label="Bencana Aktif"
        value={data.totalActiveDisasters.toString()}
        bgColor="bg-orange-100 dark:bg-orange-950"
        iconColor="text-orange-600 dark:text-orange-400"
      />
      <WidgetCard
        icon={<Ticket className="h-5 w-5" />}
        label="Tiket Aktif"
        value={data.totalActiveTickets.toString()}
        bgColor="bg-blue-100 dark:bg-blue-950"
        iconColor="text-blue-600 dark:text-blue-400"
      />
      <WidgetCard
        icon={<CheckCircle className="h-5 w-5" />}
        label="Selesai"
        value={data.totalCompletedTickets.toString()}
        bgColor="bg-green-100 dark:bg-green-950"
        iconColor="text-green-600 dark:text-green-400"
      />
      <WidgetCard
        icon={<Banknote className="h-5 w-5" />}
        label="Anggaran"
        value={formatRupiah(data.totalOngoingBudget)}
        bgColor="bg-purple-100 dark:bg-purple-950"
        iconColor="text-purple-600 dark:text-purple-400"
      />
    </div>
  );
}
