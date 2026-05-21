"use client";

import { SummaryWidgets } from "@/features/dashboard/components/SummaryWidgets";
import { ProvinceTable } from "@/features/dashboard/components/ProvinceTable";
import { DisasterChart } from "@/features/dashboard/components/DisasterChart";
import { RecentActivities } from "@/features/dashboard/components/RecentActivities";
import { MyTickets } from "@/features/dashboard/components/MyTickets";
import { IndonesiaHeatmap } from "@/components/maps/IndonesiaHeatmap";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DashboardNasionalPage() {
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Dashboard Nasional
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Ringkasan penanggulangan bencana seluruh Indonesia
        </p>
      </div>

      {/* My Tickets - only visible for field_officer */}
      <MyTickets />

      {/* Summary widgets */}
      <SummaryWidgets />

      {/* Indonesia Heatmap - right after summary */}
      <Card>
        <CardHeader>
          <CardTitle>Peta Indonesia</CardTitle>
        </CardHeader>
        <CardContent>
          <IndonesiaHeatmap />
        </CardContent>
      </Card>

      {/* Chart and Activities - 2 column on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Disaster chart */}
        <Card>
          <CardHeader>
            <CardTitle>Distribusi Jenis Bencana</CardTitle>
          </CardHeader>
          <CardContent>
            <DisasterChart />
          </CardContent>
        </Card>

        {/* Recent activities - master reports only */}
        <Card>
          <CardHeader>
            <CardTitle>Aktivitas Laporan Terbaru</CardTitle>
          </CardHeader>
          <CardContent>
            <RecentActivities />
          </CardContent>
        </Card>
      </div>

      {/* Province table - top 10 with show more */}
      <Card>
        <CardHeader>
          <CardTitle>Statistik per Provinsi</CardTitle>
        </CardHeader>
        <CardContent>
          <ProvinceTable />
        </CardContent>
      </Card>
    </div>
  );
}
