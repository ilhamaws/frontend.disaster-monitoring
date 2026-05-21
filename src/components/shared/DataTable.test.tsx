import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { type ColumnDef } from "@tanstack/react-table";
import { DataTable } from "./DataTable";

// Mock useMediaQuery to control mobile/desktop rendering
vi.mock("@/hooks/useMediaQuery", () => ({
  useIsMobile: vi.fn(() => false),
  useMediaQuery: vi.fn(() => false),
  useIsDesktop: vi.fn(() => true),
}));

interface TestRow {
  id: number;
  name: string;
  status: string;
}

const testColumns: ColumnDef<TestRow, unknown>[] = [
  {
    accessorKey: "id",
    header: "ID",
  },
  {
    accessorKey: "name",
    header: "Nama",
  },
  {
    accessorKey: "status",
    header: "Status",
  },
];

const testData: TestRow[] = [
  { id: 1, name: "Banjir Jakarta", status: "active" },
  { id: 2, name: "Gempa Lombok", status: "completed" },
  { id: 3, name: "Longsor Bandung", status: "draft" },
  { id: 4, name: "Kebakaran Kalimantan", status: "active" },
  { id: 5, name: "Tsunami Aceh", status: "closed" },
];

describe("DataTable", () => {
  it("renders table with data", () => {
    render(<DataTable columns={testColumns} data={testData} />);

    expect(screen.getByText("Banjir Jakarta")).toBeInTheDocument();
    expect(screen.getByText("Gempa Lombok")).toBeInTheDocument();
    expect(screen.getByText("Longsor Bandung")).toBeInTheDocument();
  });

  it("renders column headers", () => {
    render(<DataTable columns={testColumns} data={testData} />);

    expect(screen.getByText("ID")).toBeInTheDocument();
    expect(screen.getByText("Nama")).toBeInTheDocument();
    expect(screen.getByText("Status")).toBeInTheDocument();
  });

  it("shows loading skeleton when loading is true", () => {
    const { container } = render(
      <DataTable columns={testColumns} data={[]} loading={true} />,
    );

    // LoadingSkeleton renders animated pulse elements
    const pulseElements = container.querySelectorAll(".animate-pulse");
    expect(pulseElements.length).toBeGreaterThan(0);
  });

  it("shows empty state when no data", () => {
    render(<DataTable columns={testColumns} data={[]} />);

    expect(screen.getByText("Tidak ada data")).toBeInTheDocument();
  });

  it("renders search input when searchable is true", () => {
    render(
      <DataTable
        columns={testColumns}
        data={testData}
        searchable={true}
        searchPlaceholder="Cari laporan..."
      />,
    );

    expect(screen.getByPlaceholderText("Cari laporan...")).toBeInTheDocument();
  });

  it("does not render search input when searchable is false", () => {
    render(
      <DataTable columns={testColumns} data={testData} searchable={false} />,
    );

    expect(screen.queryByPlaceholderText("Cari...")).not.toBeInTheDocument();
  });

  it("filters data when search input changes", () => {
    render(
      <DataTable columns={testColumns} data={testData} searchable={true} />,
    );

    const searchInput = screen.getByPlaceholderText("Cari...");
    fireEvent.change(searchInput, { target: { value: "Banjir" } });

    expect(screen.getByText("Banjir Jakarta")).toBeInTheDocument();
    expect(screen.queryByText("Gempa Lombok")).not.toBeInTheDocument();
  });

  it("calls onRowClick when a row is clicked", () => {
    const handleRowClick = vi.fn();

    render(
      <DataTable
        columns={testColumns}
        data={testData}
        onRowClick={handleRowClick}
      />,
    );

    fireEvent.click(screen.getByText("Banjir Jakarta"));
    expect(handleRowClick).toHaveBeenCalledWith(testData[0]);
  });

  it("shows pagination info", () => {
    render(<DataTable columns={testColumns} data={testData} pageSize={2} />);

    expect(screen.getByText("Menampilkan 1-2 dari 5")).toBeInTheDocument();
  });

  it("navigates to next page", () => {
    render(<DataTable columns={testColumns} data={testData} pageSize={2} />);

    const nextButton = screen.getByRole("button", { name: /selanjutnya/i });
    fireEvent.click(nextButton);

    expect(screen.getByText("Menampilkan 3-4 dari 5")).toBeInTheDocument();
  });

  it("disables previous button on first page", () => {
    render(<DataTable columns={testColumns} data={testData} pageSize={2} />);

    const prevButton = screen.getByRole("button", { name: /sebelumnya/i });
    expect(prevButton).toBeDisabled();
  });

  it("renders mobile card view when isMobile is true", async () => {
    const { useIsMobile } = await import("@/hooks/useMediaQuery");
    vi.mocked(useIsMobile).mockReturnValue(true);

    const { container } = render(
      <DataTable columns={testColumns} data={testData} />,
    );

    // Cards have rounded-lg border p-4 classes
    const cards = container.querySelectorAll(".rounded-lg.border.p-4");
    expect(cards.length).toBeGreaterThan(0);

    // Reset mock
    vi.mocked(useIsMobile).mockReturnValue(false);
  });

  it("supports server-side pagination with onPageChange", () => {
    const handlePageChange = vi.fn();

    render(
      <DataTable
        columns={testColumns}
        data={testData.slice(0, 2)}
        totalItems={5}
        currentPage={1}
        onPageChange={handlePageChange}
        pageSize={2}
      />,
    );

    expect(screen.getByText("Menampilkan 1-2 dari 5")).toBeInTheDocument();

    const nextButton = screen.getByRole("button", { name: /selanjutnya/i });
    fireEvent.click(nextButton);

    expect(handlePageChange).toHaveBeenCalledWith(2);
  });
});
