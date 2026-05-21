"use client";

import { useState, useEffect } from "react";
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
import { useUpdateUser } from "@/features/users/hooks/use-users";
import { useAuthStore } from "@/stores/auth-store";
import type { User } from "@/types";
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

const editUserSchema = z.object({
  name: z.string().min(3, "Nama minimal 3 karakter"),
  email: z.email("Email tidak valid"),
  password: z
    .string()
    .optional()
    .refine((val) => !val || val.length >= 8, {
      message: "Password minimal 8 karakter",
    }),
  role: z.enum(["superadmin", "admin", "mandor", "field_officer"], {
    error: "Role wajib dipilih",
  }),
});

type EditUserFormValues = z.infer<typeof editUserSchema>;

interface EditUserFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
}

export function EditUserForm({ open, onOpenChange, user }: EditUserFormProps) {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const updateUser = useUpdateUser();
  const currentUser = useAuthStore((s) => s.user);
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const canManagePermissions = hasPermission("canManagePermissions");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EditUserFormValues>();

  const selectedRole = watch("role");

  // Pre-fill form when user changes
  useEffect(() => {
    if (user) {
      reset({
        name: user.name,
        email: user.email,
        password: "",
        role: user.role,
      });
      setPermissions(user.permissions ?? []);
      setStatus(user.status);
    }
  }, [user, reset]);

  const togglePermission = (perm: Permission) => {
    setPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm],
    );
  };

  const onSubmit = async (data: EditUserFormValues) => {
    if (!user) return;

    const parsed = editUserSchema.safeParse(data);
    if (!parsed.success) return;

    try {
      const updateData: Partial<Omit<User, "id" | "createdAt">> = {
        name: parsed.data.name,
        email: parsed.data.email,
        role: parsed.data.role as UserRole,
        permissions,
        status,
        updatedAt: new Date().toISOString(),
      };

      // Only include password if provided
      if (parsed.data.password && parsed.data.password.length > 0) {
        updateData.password = parsed.data.password;
      }

      await updateUser.mutateAsync({
        id: user.id,
        data: updateData,
        updatedByUserId: currentUser?.id ?? "",
      });
      toast.success("Pengguna berhasil diperbarui");
      onOpenChange(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal memperbarui pengguna",
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Pengguna</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="edit-name">Nama</Label>
            <Input
              id="edit-name"
              placeholder="Nama lengkap"
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-red-500">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-email">Email</Label>
            <Input
              id="edit-email"
              type="email"
              placeholder="email@example.com"
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs text-red-500">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-password">
              Password{" "}
              <span className="text-muted-foreground font-normal">
                (kosongkan jika tidak diubah)
              </span>
            </Label>
            <Input
              id="edit-password"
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
                setValue("role", val as EditUserFormValues["role"])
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

          {canManagePermissions && (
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
          )}

          <div className="flex items-center justify-between">
            <Label htmlFor="edit-status">Status Aktif</Label>
            <Switch
              id="edit-status"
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
              disabled={isSubmitting || updateUser.isPending}
            >
              {updateUser.isPending ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
