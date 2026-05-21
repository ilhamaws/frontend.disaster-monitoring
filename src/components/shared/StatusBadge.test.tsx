import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { StatusBadge } from "./StatusBadge";

describe("StatusBadge", () => {
  it("renders report status badge with correct label", () => {
    render(<StatusBadge status="active" variant="report" />);
    expect(screen.getByText("Active")).toBeInTheDocument();
  });

  it("renders ticket status badge with correct label", () => {
    render(<StatusBadge status="in_progress" variant="ticket" />);
    expect(screen.getByText("In Progress")).toBeInTheDocument();
  });

  it("applies correct color classes for report status", () => {
    render(<StatusBadge status="completed" variant="report" />);
    const badge = screen.getByText("Completed");
    expect(badge).toHaveClass("bg-green-100", "text-green-700");
  });

  it("applies correct color classes for ticket status", () => {
    render(<StatusBadge status="on_review" variant="ticket" />);
    const badge = screen.getByText("On Review");
    expect(badge).toHaveClass("bg-yellow-100", "text-yellow-700");
  });

  it("renders as a pill with rounded-full class", () => {
    render(<StatusBadge status="draft" variant="report" />);
    const badge = screen.getByText("Draft");
    expect(badge).toHaveClass("rounded-full");
  });

  it("accepts custom className", () => {
    render(<StatusBadge status="todo" variant="ticket" className="ml-2" />);
    const badge = screen.getByText("To Do");
    expect(badge).toHaveClass("ml-2");
  });

  it("returns null for invalid status", () => {
    const { container } = render(
      <StatusBadge status={"invalid" as never} variant="report" />,
    );
    expect(container.firstChild).toBeNull();
  });
});
