"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useCreateTicket } from "@/features/tickets/hooks/use-tickets";
import { useUsers } from "@/features/users/hooks/use-users";
import { useAuthStore } from "@/stores/auth-store";

const createTicketSchema = z.object({
  title: z.string().min(5, "Judul minimal 5 karakter"),
  description: z.string().min(1, "Deskripsi wajib diisi"),
  assigneeId: z.string().min(1, "Pilih petugas lapangan"),
  priority: z.enum(["low", "medium", "high", "critical"], {
    error: "Pilih prioritas",
  }),
  estimatedCost: z.number().optional(),
  dueDate: z.string().optional(),
});

type CreateTicketFormData = z.infer<typeof createTicketSchema>;

interface CreateTicketFormProps {
  masterReportId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PRIORITY_OPTIONS = [
  { value: "low", label: "Rendah" },
  { value: "medium", label: "Sedang" },
  { value: "high", label: "Tinggi" },
  { value: "critical", label: "Kritis" },
];

export function CreateTicketForm({
  masterReportId,
  open,
  onOpenChange,
}: CreateTicketFormProps) {
  const createTicket = useCreateTicket();
  const user = useAuthStore((s) => s.user);
  const { data: fieldOfficers, isLoading: officersLoading } = useUsers(
    undefined,
    "field_officer",
  );

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateTicketFormData>({
    resolver: zodResolver(createTicketSchema),
    defaultValues: {
      title: "",
      description: "",
      assigneeId: "",
      estimatedCost: undefined,
      dueDate: "",
    },
  });

  const onSubmit = async (data: CreateTicketFormData) => {
    if (!user) {
      toast.error("Anda harus login terlebih dahulu");
      return;
    }

    try {
      await createTicket.mutateAsync({
        input: {
          title: data.title,
          description: data.description,
          assigneeId: data.assigneeId,
          priority: data.priority,
          estimatedCost: data.estimatedCost,
          dueDate: data.dueDate || undefined,
        },
        masterReportId,
        createdBy: user.id,
      });

      toast.success("Tiket berhasil dibuat");
      reset();
      onOpenChange(false);
    } catch {
      toast.error("Gagal membuat tiket. Silakan coba lagi.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Buat Tiket Baru</DialogTitle>
          <DialogDescription>
            Buat tiket tugas untuk petugas lapangan
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="ticket-title">Judul</Label>
            <Input
              id="ticket-title"
              placeholder="Masukkan judul tiket (minimal 5 karakter)"
              {...register("title")}
              aria-invalid={!!errors.title}
            />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="ticket-description">Deskripsi</Label>
            <Textarea
              id="ticket-description"
              placeholder="Jelaskan tugas yang harus dilakukan"
              rows={3}
              {...register("description")}
              aria-invalid={!!errors.description}
            />
            {errors.description && (
              <p className="text-sm text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Assignee */}
          <div className="space-y-1.5">
            <Label htmlFor="ticket-assignee">Petugas Lapangan</Label>
            <Select
              onValueChange={(value) => {
                if (value) {
                  setValue("assigneeId", value as string, {
                    shouldValidate: true,
                  });
                }
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue
                  placeholder={
                    officersLoading
                      ? "Memuat petugas..."
                      : "Pilih petugas lapangan"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {fieldOfficers?.map((officer) => (
                  <SelectItem key={officer.id} value={officer.id}>
                    {officer.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.assigneeId && (
              <p className="text-sm text-destructive">
                {errors.assigneeId.message}
              </p>
            )}
          </div>

          {/* Priority */}
          <div className="space-y-1.5">
            <Label htmlFor="ticket-priority">Prioritas</Label>
            <Select
              onValueChange={(value) => {
                if (value) {
                  setValue(
                    "priority",
                    value as CreateTicketFormData["priority"],
                    { shouldValidate: true },
                  );
                }
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Pilih prioritas" />
              </SelectTrigger>
              <SelectContent>
                {PRIORITY_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.priority && (
              <p className="text-sm text-destructive">
                {errors.priority.message}
              </p>
            )}
          </div>

          {/* Estimated Cost (optional) */}
          <div className="space-y-1.5">
            <Label htmlFor="ticket-cost">
              Estimasi Biaya (Rp){" "}
              <span className="text-muted-foreground font-normal">
                — opsional
              </span>
            </Label>
            <Input
              id="ticket-cost"
              type="number"
              placeholder="0"
              min={0}
              {...register("estimatedCost", { valueAsNumber: true })}
            />
          </div>

          {/* Due Date (optional) */}
          <div className="space-y-1.5">
            <Label htmlFor="ticket-due-date">
              Tenggat Waktu{" "}
              <span className="text-muted-foreground font-normal">
                — opsional
              </span>
            </Label>
            <Input id="ticket-due-date" type="date" {...register("dueDate")} />
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="size-4 animate-spin mr-1.5" />
              )}
              Buat Tiket
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
