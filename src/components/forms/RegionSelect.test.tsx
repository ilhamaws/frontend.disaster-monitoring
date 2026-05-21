import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { RegionSelect } from "./RegionSelect";

// Mock the region service
vi.mock("@/services/region-service", () => ({
  getProvinces: vi.fn(() =>
    Promise.resolve([
      { id: "32", name: "JAWA BARAT" },
      { id: "33", name: "JAWA TENGAH" },
    ]),
  ),
  getRegencies: vi.fn((provinceId: string) => {
    if (provinceId === "32") {
      return Promise.resolve([
        { id: "3201", province_id: "32", name: "KAB. BOGOR" },
        { id: "3202", province_id: "32", name: "KAB. SUKABUMI" },
      ]);
    }
    return Promise.resolve([]);
  }),
  getDistricts: vi.fn((regencyId: string) => {
    if (regencyId === "3201") {
      return Promise.resolve([
        { id: "320101", regency_id: "3201", name: "Cibinong" },
        { id: "320102", regency_id: "3201", name: "Gunung Putri" },
      ]);
    }
    return Promise.resolve([]);
  }),
  getVillages: vi.fn((districtId: string) => {
    if (districtId === "320101") {
      return Promise.resolve([
        { id: "3201012001", district_id: "320101", name: "Pondok Rajeg" },
      ]);
    }
    return Promise.resolve([]);
  }),
}));

describe("RegionSelect", () => {
  const defaultProps = {
    onProvinceChange: vi.fn(),
    onRegencyChange: vi.fn(),
    onDistrictChange: vi.fn(),
    onVillageChange: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders all labels correctly", async () => {
    render(<RegionSelect {...defaultProps} />);

    await waitFor(() => {
      expect(screen.getByText("Provinsi")).toBeInTheDocument();
    });
    expect(screen.getByText("Kota/Kabupaten")).toBeInTheDocument();
    expect(screen.getByText("Kecamatan")).toBeInTheDocument();
  });

  it("renders village dropdown when showVillage is true", async () => {
    render(<RegionSelect {...defaultProps} showVillage />);

    await waitFor(() => {
      expect(screen.getByText("Desa/Kelurahan")).toBeInTheDocument();
    });
  });

  it("does not render village dropdown by default", async () => {
    render(<RegionSelect {...defaultProps} />);

    await waitFor(() => {
      expect(screen.getByText("Provinsi")).toBeInTheDocument();
    });
    expect(screen.queryByText("Desa/Kelurahan")).not.toBeInTheDocument();
  });

  it("loads provinces on mount", async () => {
    const { getProvinces } = await import("@/services/region-service");
    render(<RegionSelect {...defaultProps} />);

    await waitFor(() => {
      expect(getProvinces).toHaveBeenCalledTimes(1);
    });
  });

  it("loads regencies when provinceValue is provided", async () => {
    const { getRegencies } = await import("@/services/region-service");
    render(<RegionSelect {...defaultProps} provinceValue="32" />);

    await waitFor(() => {
      expect(getRegencies).toHaveBeenCalledWith("32");
    });
  });

  it("loads districts when regencyValue is provided", async () => {
    const { getDistricts } = await import("@/services/region-service");
    render(
      <RegionSelect {...defaultProps} provinceValue="32" regencyValue="3201" />,
    );

    await waitFor(() => {
      expect(getDistricts).toHaveBeenCalledWith("3201");
    });
  });

  it("loads villages when districtValue is provided and showVillage is true", async () => {
    const { getVillages } = await import("@/services/region-service");
    render(
      <RegionSelect
        {...defaultProps}
        provinceValue="32"
        regencyValue="3201"
        districtValue="320101"
        showVillage
      />,
    );

    await waitFor(() => {
      expect(getVillages).toHaveBeenCalledWith("320101");
    });
  });

  it("does not load villages when showVillage is false", async () => {
    const { getVillages } = await import("@/services/region-service");
    render(
      <RegionSelect
        {...defaultProps}
        provinceValue="32"
        regencyValue="3201"
        districtValue="320101"
        showVillage={false}
      />,
    );

    await waitFor(() => {
      expect(getVillages).not.toHaveBeenCalled();
    });
  });

  it("applies custom className", async () => {
    const { container } = render(
      <RegionSelect {...defaultProps} className="custom-class" />,
    );

    await waitFor(() => {
      expect(container.firstChild).toHaveClass("custom-class");
    });
  });
});
