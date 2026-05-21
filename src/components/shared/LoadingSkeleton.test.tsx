import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { LoadingSkeleton } from "./LoadingSkeleton";

describe("LoadingSkeleton", () => {
  it("renders card variant with default count of 3", () => {
    const { container } = render(<LoadingSkeleton variant="card" />);
    const cards = container.querySelectorAll(".rounded-lg.border");
    expect(cards).toHaveLength(3);
  });

  it("renders card variant with custom count", () => {
    const { container } = render(<LoadingSkeleton variant="card" count={5} />);
    const cards = container.querySelectorAll(".rounded-lg.border");
    expect(cards).toHaveLength(5);
  });

  it("renders table variant with correct number of rows", () => {
    const { container } = render(<LoadingSkeleton variant="table" count={4} />);
    const rows = container.querySelectorAll(".border-t");
    expect(rows).toHaveLength(4);
  });

  it("renders map variant with a large placeholder", () => {
    const { container } = render(<LoadingSkeleton variant="map" />);
    const mapPlaceholder = container.querySelector(".h-64");
    expect(mapPlaceholder).toBeInTheDocument();
  });

  it("uses animate-pulse for animation", () => {
    const { container } = render(<LoadingSkeleton variant="card" count={1} />);
    const pulseElements = container.querySelectorAll(".animate-pulse");
    expect(pulseElements.length).toBeGreaterThan(0);
  });

  it("accepts custom className", () => {
    const { container } = render(
      <LoadingSkeleton variant="card" className="mt-4" />,
    );
    expect(container.firstChild).toHaveClass("mt-4");
  });
});
