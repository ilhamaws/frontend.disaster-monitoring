"use client";

import { useEffect } from "react";
import { initializeApp } from "@/services/init-service";

/**
 * Client component that initializes mock data on first load.
 * Calls initializeApp() on mount to seed localStorage with mock data.
 */
export function AppInitializer({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    initializeApp();
  }, []);

  return <>{children}</>;
}
