"use client";

import { QueryProvider } from "./QueryProvider";
import { ThemeProvider } from "./ThemeProvider";
import { AppInitializer } from "./AppInitializer";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <QueryProvider>
        <AppInitializer>{children}</AppInitializer>
      </QueryProvider>
    </ThemeProvider>
  );
}
