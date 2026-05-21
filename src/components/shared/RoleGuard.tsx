"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/auth-store";
import { ROUTE_ACCESS, DEFAULT_ROUTE_BY_ROLE } from "@/constants/routes";

interface RoleGuardProps {
  children: React.ReactNode;
}

/**
 * Normalizes a pathname to match against ROUTE_ACCESS keys.
 * Converts dynamic segments (e.g., /reports/abc123) to pattern form (e.g., /reports/[id]).
 */
function normalizePathname(pathname: string): string {
  // Remove trailing slash
  const normalized =
    pathname.endsWith("/") && pathname !== "/"
      ? pathname.slice(0, -1)
      : pathname;

  // Match against known route patterns
  const patterns = Object.keys(ROUTE_ACCESS);

  for (const pattern of patterns) {
    const patternParts = pattern.split("/");
    const pathParts = normalized.split("/");

    if (patternParts.length !== pathParts.length) continue;

    let matches = true;
    for (let i = 0; i < patternParts.length; i++) {
      // Dynamic segment (e.g., [id]) matches any value
      if (patternParts[i].startsWith("[") && patternParts[i].endsWith("]")) {
        continue;
      }
      if (patternParts[i] !== pathParts[i]) {
        matches = false;
        break;
      }
    }

    if (matches) {
      return pattern;
    }
  }

  // Return the normalized pathname if no pattern matches
  return normalized;
}

/**
 * RoleGuard checks if the current user's role has access to the current route.
 * If unauthorized, redirects to the user's default page and shows a toast warning.
 */
export function RoleGuard({ children }: RoleGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (!user) return;

    const normalizedPath = normalizePathname(pathname);
    const allowedRoles = ROUTE_ACCESS[normalizedPath];

    // If route is not in the access matrix, allow access (unprotected route)
    if (!allowedRoles) return;

    // Check if user's role is in the allowed roles
    if (!allowedRoles.includes(user.role)) {
      const defaultRoute = DEFAULT_ROUTE_BY_ROLE[user.role];
      toast.warning("Anda tidak memiliki akses ke halaman tersebut.");
      router.replace(defaultRoute);
    }
  }, [pathname, user, router]);

  // If no user, let AuthGuard handle it
  if (!user) return <>{children}</>;

  // Check access synchronously for initial render
  const normalizedPath = normalizePathname(pathname);
  const allowedRoles = ROUTE_ACCESS[normalizedPath];

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
}
