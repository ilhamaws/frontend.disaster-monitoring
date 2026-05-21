"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CreateReportForm } from "@/features/master-reports/components/CreateReportForm";

export default function CreateReportPage() {
  const router = useRouter();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/reports")}
          className="gap-1.5"
        >
          <ArrowLeft className="size-4" />
          Kembali
        </Button>
      </div>

      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          Buat Laporan Baru
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Isi formulir di bawah untuk membuat laporan bencana baru
        </p>
      </div>

      {/* Form Card */}
      <Card>
        <CardContent className="pt-2">
          <CreateReportForm />
        </CardContent>
      </Card>
    </div>
  );
}
