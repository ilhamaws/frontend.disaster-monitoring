import { describe, it, expect } from "vitest";

describe("Project Setup", () => {
  it("should have vitest configured correctly", () => {
    expect(true).toBe(true);
  });

  it("should resolve path aliases", async () => {
    const { cn } = await import("@/lib/utils");
    expect(cn).toBeDefined();
    expect(typeof cn).toBe("function");
  });
});
