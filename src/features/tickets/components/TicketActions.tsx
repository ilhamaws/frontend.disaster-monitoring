"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { useUpdateTicketStatus } from "@/features/tickets/hooks/use-tickets";
import { useAuthStore } from "@/stores/auth-store";
import { TICKET_TRANSITIONS } from "@/constants/status-transitions";
import { TICKET_TRANSITION_ROLES } from "@/constants/role-permissions";
import type { TicketStatus } from "@/types/enums";

interface TicketActionsProps {
  ticketId: string;
  masterReportId: string;
  currentStatus: TicketStatus;
}

interface TransitionConfig {
  label: string;
  variant: "default" | "outline";
  className?: string;
  confirmTitle: string;
  confirmDescription: string;
}

const TRANSITION_CONFIG: Record<string, TransitionConfig> = {
  "todo->in_progress": {
    label: "Mulai Kerjakan",
    variant: "default",
    confirmTitle: "Mulai Kerjakan Tiket",
    confirmDescription:
      "Anda akan mulai mengerjakan tiket ini. Status akan berubah menjadi In Progress.",
  },
  "in_progress->on_review": {
    label: "Ajukan Review",
    variant: "default",
    className: "bg-yellow-600 hover:bg-yellow-700 text-white",
    confirmTitle: "Ajukan Review",
    confirmDescription:
      "Tiket akan diajukan untuk review oleh Mandor. Pastikan pekerjaan sudah selesai.",
  },
  "on_review->done": {
    label: "Setujui",
    variant: "default",
    className: "bg-green-600 hover:bg-green-700 text-white",
    confirmTitle: "Setujui Tiket",
    confirmDescription:
      "Tiket akan ditandai sebagai selesai. Pastikan pekerjaan sudah memenuhi standar.",
  },
  "on_review->revision": {
    label: "Minta Revisi",
    variant: "outline",
    className:
      "border-orange-300 text-orange-600 hover:bg-orange-50 dark:border-orange-700 dark:text-orange-400 dark:hover:bg-orange-950",
    confirmTitle: "Minta Revisi",
    confirmDescription:
      "Tiket akan dikembalikan ke petugas lapangan untuk diperbaiki.",
  },
  "revision->on_review": {
    label: "Ajukan Ulang",
    variant: "default",
    className: "bg-blue-600 hover:bg-blue-700 text-white",
    confirmTitle: "Ajukan Ulang",
    confirmDescription:
      "Tiket akan diajukan ulang untuk review setelah revisi selesai.",
  },
};

export function TicketActions({
  ticketId,
  masterReportId,
  currentStatus,
}: TicketActionsProps) {
  const user = useAuthStore((s) => s.user);
  const updateStatus = useUpdateTicketStatus();
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    targetStatus: TicketStatus | null;
    config: TransitionConfig | null;
  }>({ open: false, targetStatus: null, config: null });

  if (!user) return null;

  // Get allowed transitions for current status
  const allowedTargets = TICKET_TRANSITIONS[currentStatus] ?? [];

  // Filter by current user's role
  const availableTransitions = allowedTargets.filter((target) => {
    const key = `${currentStatus}->${target}`;
    const allowedRoles = TICKET_TRANSITION_ROLES[key];
    if (!allowedRoles) return false;
    return allowedRoles.includes(user.role);
  });

  if (availableTransitions.length === 0) return null;

  const handleTransitionClick = (targetStatus: TicketStatus) => {
    const key = `${currentStatus}->${targetStatus}`;
    const config = TRANSITION_CONFIG[key];

    if (!config) {
      toast.error("Transisi tidak valid.");
      return;
    }

    setConfirmDialog({ open: true, targetStatus, config });
  };

  const handleConfirm = () => {
    if (!confirmDialog.targetStatus || !user) return;

    updateStatus.mutate(
      {
        id: ticketId,
        status: confirmDialog.targetStatus,
        userId: user.id,
        masterReportId,
      },
      {
        onSuccess: () => {
          toast.success("Status tiket berhasil diperbarui.");
        },
        onError: () => {
          toast.error("Gagal memperbarui status tiket. Silakan coba lagi.");
        },
      },
    );
  };

  return (
    <div className="flex flex-wrap gap-2">
      {availableTransitions.map((target) => {
        const key = `${currentStatus}->${target}`;
        const config = TRANSITION_CONFIG[key];
        if (!config) return null;

        return (
          <Button
            key={key}
            variant={config.variant}
            className={config.className}
            onClick={() => handleTransitionClick(target)}
            disabled={updateStatus.isPending}
          >
            {config.label}
          </Button>
        );
      })}

      <ConfirmDialog
        open={confirmDialog.open}
        onOpenChange={(open) => setConfirmDialog((prev) => ({ ...prev, open }))}
        title={confirmDialog.config?.confirmTitle ?? ""}
        description={confirmDialog.config?.confirmDescription ?? ""}
        confirmLabel={confirmDialog.config?.label ?? "Konfirmasi"}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
