import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/types";
import type { Permission } from "@/types/permissions";
import { DEFAULT_ROLE_PERMISSIONS } from "@/types/permissions";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

interface AuthActions {
  login: (user: User, token: string) => void;
  logout: () => void;
  getCurrentUser: () => User | null;
  getEffectivePermissions: () => Permission[];
  hasPermission: (permission: Permission) => boolean;
  hasAllPermissions: (permissions: Permission[]) => boolean;
  hasAnyPermission: (permissions: Permission[]) => boolean;
}

export type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // State
      user: null,
      token: null,
      isAuthenticated: false,

      // Actions
      login: (user: User, token: string) => {
        set({ user, token, isAuthenticated: true });
      },

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
      },

      getCurrentUser: () => {
        return get().user;
      },

      getEffectivePermissions: () => {
        const { user } = get();
        if (!user) return [];

        const rolePermissions = DEFAULT_ROLE_PERMISSIONS[user.role] ?? [];
        const customPermissions = user.permissions ?? [];

        // Union of role defaults + custom permissions (no duplicates)
        const permissionSet = new Set<Permission>([
          ...rolePermissions,
          ...customPermissions,
        ]);

        return Array.from(permissionSet);
      },

      hasPermission: (permission: Permission) => {
        const effectivePermissions = get().getEffectivePermissions();
        return effectivePermissions.includes(permission);
      },

      hasAllPermissions: (permissions: Permission[]) => {
        const effectivePermissions = get().getEffectivePermissions();
        return permissions.every((p) => effectivePermissions.includes(p));
      },

      hasAnyPermission: (permissions: Permission[]) => {
        const effectivePermissions = get().getEffectivePermissions();
        return permissions.some((p) => effectivePermissions.includes(p));
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
