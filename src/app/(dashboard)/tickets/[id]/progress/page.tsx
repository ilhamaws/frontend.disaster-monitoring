"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UploadProgressForm } from "@/features/tickets/components/UploadProgressForm";

export default function TicketProgressPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  return (
    <div className="max-w-lg mx-auto space-y-6 pb-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push(`/tickets/${id}`)}
          className="gap-1.5 shrink-0"
        >
          <ArrowLeft className="size-4" />
          <span className="hidden sm:inline">Kembali</span>
        </Button>
        <h1 className="text-xl font-semibold text-foreground">
          Upload Progress
        </h1>
      </div>

      {/* Form */}
      <UploadProgressForm ticketId={id} />
    </div>
  );
}
