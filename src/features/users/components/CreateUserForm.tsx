"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod/v4";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateUser } from "@/features/users/hooks/use-users";
import { useAuthStore } from "@/stores/auth-store";
import type { Permission } from "@/types/permissions";
import type { UserRole } from "@/types/enums";

const ALL_PERMISSIONS: { value: Permission; label: string }[] = [
  { value: "canSeeBudget", label: "Lihat Anggaran" },
  { value: "canExportData", label: "Ekspor Data" },
  { value: "canManageAllProvinces", label: "Kelola Semua Provinsi" },
  { value: "canViewSensitiveData", label: "Lihat Data Sensitif" },
  { value: "canBulkAssign", label: "Assign Massal" },
  { value: "canDeleteReports", label: "Hapus Laporan" },
  { value: "canOverrideGPS", label: "Override GPS" },
  { value: "canEditClosedReports", label: "Edit Laporan Tertutup" },
  { value: "canManagePermissions", label: "Kelola Permissions" },
  { value: "canViewAnalytics", label: "Lihat Analitik" },
];

const createUserSchema = z.object({
  name: z.string().min(3, "Nama minimal 3 karakter"),
  email: z.email("Email tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter"),
  role: z.enum(["superadmin", "admin", "mandor", "field_officer"], {
    error: "Role wajib dipilih",
  }),
});

type CreateUserFormValues = z.infer<typeof createUserSchema>;

interface CreateUserFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateUserForm({ open, onOpenChange }: CreateUserFormProps) {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const createUser = useCreateUser();
  const currentUser = useAuthStore((s) => s.user);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserFormValues>();

  const selectedRole = watch("role");

  const togglePermission = (perm: Permission) => {
    setPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm],
    );
  };

  const onSubmit = async (data: CreateUserFormValues) => {
    const parsed = createUserSchema.safeParse(data);
    if (!parsed.success) return;

    try {
      await createUser.mutateAsync({
        input: {
          name: parsed.data.name,
          email: parsed.data.email,
          password: parsed.data.password,
          role: parsed.data.role as UserRole,
          permissions,
          status,
        },
        createdByUserId: currentUser?.id ?? "",
      });
      toast.success("Pengguna berhasil dibuat");
      reset();
      setPermissions([]);
      setStatus("active");
      onOpenChange(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal membuat pengguna",
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tambah Pengguna Baru</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="create-name">Nama</Label>
            <Input
              id="create-name"
              placeholder="Nama lengkap"
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-red-500">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="create-email">Email</Label>
            <Input
              id="create-email"
              type="email"
              placeholder="email@example.com"
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs text-red-500">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="create-password">Password</Label>
            <Input
              id="create-password"
              type="password"
              placeholder="Minimal 8 karakter"
              {...register("password")}
            />
            {errors.password && (
              <p className="text-xs text-red-500">{errors.password.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Role</Label>
            <Select
              value={selectedRole}
              onValueChange={(val) =>
                setValue("role", val as CreateUserFormValues["role"])
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="superadmin">Superadmin</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="mandor">Mandor</SelectItem>
                <SelectItem value="field_officer">Field Officer</SelectItem>
              </SelectContent>
            </Select>
            {errors.role && (
              <p className="text-xs text-red-500">{errors.role.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Permissions</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-md border p-3">
              {ALL_PERMISSIONS.map((perm) => (
                <label
                  key={perm.value}
                  className="flex items-center gap-2 text-sm cursor-pointer"
                >
                  <Checkbox
                    checked={permissions.includes(perm.value)}
                    onCheckedChange={() => togglePermission(perm.value)}
                  />
                  <span>{perm.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="create-status">Status Aktif</Label>
            <Switch
              id="create-status"
              checked={status === "active"}
              onCheckedChange={(checked) =>
                setStatus(checked ? "active" : "inactive")
              }
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || createUser.isPending}
            >
              {createUser.isPending ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
