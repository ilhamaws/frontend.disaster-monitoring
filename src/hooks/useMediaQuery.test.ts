import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { useMediaQuery, useIsMobile, useIsDesktop } from "./useMediaQuery";

describe("useMediaQuery", () => {
  let listeners: Map<string, (event: MediaQueryListEvent) => void>;
  let matchesMap: Map<string, boolean>;

  beforeEach(() => {
    listeners = new Map();
    matchesMap = new Map();

    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: matchesMap.get(query) ?? false,
      media: query,
      addEventListener: (
        _: string,
        handler: (event: MediaQueryListEvent) => void,
      ) => {
        listeners.set(query, handler);
      },
      removeEventListener: () => {
        listeners.delete(query);
      },
    }));
  });

  it("returns false initially (SSR safe)", () => {
    const { result } = renderHook(() => useMediaQuery("(min-width: 1024px)"));
    // After useEffect runs, it reads matchMedia which returns false
    expect(result.current).toBe(false);
  });

  it("returns true when media query matches", () => {
    matchesMap.set("(min-width: 1024px)", true);
    const { result } = renderHook(() => useMediaQuery("(min-width: 1024px)"));
    expect(result.current).toBe(true);
  });

  it("updates when media query changes", () => {
    matchesMap.set("(max-width: 767px)", false);
    const { result } = renderHook(() => useMediaQuery("(max-width: 767px)"));
    expect(result.current).toBe(false);

    act(() => {
      const handler = listeners.get("(max-width: 767px)");
      handler?.({ matches: true } as MediaQueryListEvent);
    });

    expect(result.current).toBe(true);
  });
});

describe("useIsMobile", () => {
  it("uses max-width: 767px query", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query === "(max-width: 767px)",
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));

    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(true);
  });
});

describe("useIsDesktop", () => {
  it("uses min-width: 1024px query", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query === "(min-width: 1024px)",
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));

    const { result } = renderHook(() => useIsDesktop());
    expect(result.current).toBe(true);
  });
});
