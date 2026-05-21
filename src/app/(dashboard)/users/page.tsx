"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserList } from "@/features/users/components/UserList";
import { CreateUserForm } from "@/features/users/components/CreateUserForm";
import { EditUserForm } from "@/features/users/components/EditUserForm";
import { useUsers } from "@/features/users/hooks/use-users";
import type { User } from "@/types";

export default function UsersPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const { data: users, isLoading } = useUsers();

  const handleRowClick = (user: User) => {
    setSelectedUser(user);
    setEditOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Manajemen Pengguna
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Kelola pengguna dan hak akses sistem
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)} className="gap-2">
          <Plus className="size-4" />
          Tambah Pengguna
        </Button>
      </div>

      {/* User List */}
      <UserList
        users={users ?? []}
        loading={isLoading}
        onRowClick={handleRowClick}
      />

      {/* Create User Dialog */}
      <CreateUserForm open={createOpen} onOpenChange={setCreateOpen} />

      {/* Edit User Dialog */}
      <EditUserForm
        open={editOpen}
        onOpenChange={setEditOpen}
        user={selectedUser}
      />
    </div>
  );
}
