"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { useUpdateReportStatus } from "@/features/master-reports/hooks/use-reports";
import { useAuthStore } from "@/stores/auth-store";
import { REPORT_TRANSITIONS } from "@/constants/status-transitions";
import { REPORT_TRANSITION_ROLES } from "@/constants/role-permissions";
import type { MasterReportStatus } from "@/types/enums";

interface ReportActionsProps {
  reportId: string;
  currentStatus: MasterReportStatus;
}

interface TransitionConfig {
  label: string;
  variant: "default" | "outline";
  className?: string;
  confirmTitle: string;
  confirmDescription: string;
}

const TRANSITION_CONFIG: Record<string, TransitionConfig> = {
  "draft->pending_verification": {
    label: "Ajukan Verifikasi",
    variant: "default",
    confirmTitle: "Ajukan Verifikasi",
    confirmDescription:
      "Laporan akan diajukan untuk verifikasi. Pastikan semua data sudah lengkap dan benar.",
  },
  "pending_verification->active": {
    label: "Setujui & Aktifkan",
    variant: "default",
    className: "bg-green-600 hover:bg-green-700 text-white",
    confirmTitle: "Setujui & Aktifkan Laporan",
    confirmDescription:
      "Laporan akan disetujui dan diaktifkan. Tiket dapat mulai dibuat setelah ini.",
  },
  "active->completed": {
    label: "Tandai Selesai",
    variant: "default",
    confirmTitle: "Tandai Laporan Selesai",
    confirmDescription:
      "Laporan akan ditandai sebagai selesai. Pastikan semua tiket sudah diselesaikan.",
  },
  "completed->closed": {
    label: "Tutup Laporan",
    variant: "outline",
    confirmTitle: "Tutup Laporan",
    confirmDescription:
      "Laporan akan ditutup secara permanen. Laporan yang ditutup hanya dapat dibuka kembali oleh Admin.",
  },
  "closed->reopened": {
    label: "Buka Kembali",
    variant: "outline",
    className:
      "border-orange-300 text-orange-600 hover:bg-orange-50 dark:border-orange-700 dark:text-orange-400 dark:hover:bg-orange-950",
    confirmTitle: "Buka Kembali Laporan",
    confirmDescription:
      "Laporan yang sudah ditutup akan dibuka kembali. Tindakan ini akan dicatat dalam audit log.",
  },
  "reopened->active": {
    label: "Aktifkan Kembali",
    variant: "default",
    confirmTitle: "Aktifkan Kembali Laporan",
    confirmDescription:
      "Laporan akan diaktifkan kembali dan tiket dapat dilanjutkan.",
  },
};

export function ReportActions({ reportId, currentStatus }: ReportActionsProps) {
  const user = useAuthStore((s) => s.user);
  const updateStatus = useUpdateReportStatus();
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    targetStatus: MasterReportStatus | null;
    config: TransitionConfig | null;
  }>({ open: false, targetStatus: null, config: null });

  if (!user) return null;

  // 1. Get allowed transitions for current status
  const allowedTargets = REPORT_TRANSITIONS[currentStatus] ?? [];

  // 2. Filter by current user's role
  const availableTransitions = allowedTargets.filter((target) => {
    const key = `${currentStatus}->${target}`;
    const allowedRoles = REPORT_TRANSITION_ROLES[key];
    if (!allowedRoles) return false;
    return allowedRoles.includes(user.role);
  });

  // No actions available for this user
  if (availableTransitions.length === 0) return null;

  const handleTransitionClick = (targetStatus: MasterReportStatus) => {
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
        id: reportId,
        status: confirmDialog.targetStatus,
        userId: user.id,
      },
      {
        onSuccess: () => {
          toast.success("Status laporan berhasil diperbarui.");
        },
        onError: () => {
          toast.error("Gagal memperbarui status laporan. Silakan coba lagi.");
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
