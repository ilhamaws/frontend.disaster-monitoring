"use client";

import { useState } from "react";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { RoleGuard } from "@/components/shared/RoleGuard";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Header } from "@/components/dashboard/Header";
import { MobileBottomNav } from "@/components/dashboard/MobileBottomNav";
import { MobileDrawer } from "@/components/dashboard/MobileDrawer";
import { useAuthStore } from "@/stores/auth-store";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const user = useAuthStore((state) => state.user);

  const isFieldOfficer = user?.role === "field_officer";

  return (
    <AuthGuard>
      <RoleGuard>
        <div className="flex h-screen overflow-hidden">
          {/* Desktop sidebar */}
          <Sidebar />

          {/* Main content area */}
          <div className="flex-1 flex flex-col min-w-0">
            <Header onMenuClick={() => setDrawerOpen(true)} />

            <main
              className={`flex-1 overflow-y-auto p-4 lg:p-6 ${
                isFieldOfficer ? "pb-20 lg:pb-6" : ""
              }`}
            >
              {children}
            </main>
          </div>

          {/* Mobile navigation */}
          <MobileDrawer open={drawerOpen} onOpenChange={setDrawerOpen} />
          <MobileBottomNav />
        </div>
      </RoleGuard>
    </AuthGuard>
  );
}
