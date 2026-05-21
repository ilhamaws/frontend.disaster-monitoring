"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Plus, Ticket, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

interface MobileNavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const FIELD_OFFICER_NAV: MobileNavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Reports", href: "/reports", icon: FileText },
  { label: "Create", href: "/reports/create", icon: Plus },
  { label: "My Tickets", href: "/reports", icon: Ticket },
];

/**
 * MobileBottomNav is shown only for Field Officer role on mobile (<1024px).
 * Fixed bottom bar with large touch targets.
 */
export function MobileBottomNav() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);

  // Only show for field_officer
  if (!user || user.role !== "field_officer") return null;

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border">
      <div className="flex items-center justify-around h-16">
        {FIELD_OFFICER_NAV.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;

          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 min-w-[64px] min-h-[44px] rounded-md px-2 py-1 transition-colors",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
