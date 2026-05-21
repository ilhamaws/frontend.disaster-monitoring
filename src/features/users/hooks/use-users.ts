"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as userService from "@/services/user-service";
import type { CreateUserInput } from "@/types/forms";
import type { UserRole } from "@/types/enums";
import type { User } from "@/types";

export function useUsers(search?: string, role?: UserRole) {
  return useQuery({
    queryKey: ["users", search, role],
    queryFn: () => userService.getAll(search, role),
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      input,
      createdByUserId,
    }: {
      input: CreateUserInput;
      createdByUserId: string;
    }) => userService.create(input, createdByUserId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
    },
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
      updatedByUserId,
    }: {
      id: string;
      data: Partial<Omit<User, "id" | "createdAt">>;
      updatedByUserId: string;
    }) => userService.update(id, data, updatedByUserId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
    },
  });
}

export function useToggleUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      updatedByUserId,
    }: {
      id: string;
      updatedByUserId?: string;
    }) => userService.toggleStatus(id, updatedByUserId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
    },
  });
}
