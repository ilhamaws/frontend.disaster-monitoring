import { describe, it, expect } from "vitest";
import {
  getProvinces,
  getRegencies,
  getDistricts,
  getVillages,
} from "./region-service";

describe("region-service", () => {
  describe("getProvinces", () => {
    it("returns all 38 Indonesian provinces", async () => {
      const provinces = await getProvinces();
      expect(provinces).toHaveLength(38);
    });

    it("returns provinces with correct structure", async () => {
      const provinces = await getProvinces();
      for (const province of provinces) {
        expect(province).toHaveProperty("id");
        expect(province).toHaveProperty("name");
        expect(typeof province.id).toBe("string");
        expect(typeof province.name).toBe("string");
      }
    });

    it("includes known provinces", async () => {
      const provinces = await getProvinces();
      const names = provinces.map((p) => p.name);
      expect(names).toContain("ACEH");
      expect(names).toContain("JAWA BARAT");
      expect(names).toContain("DKI JAKARTA");
      expect(names).toContain("PAPUA");
    });
  });

  describe("getRegencies", () => {
    it("returns regencies for a valid province", async () => {
      const regencies = await getRegencies("32");
      expect(regencies.length).toBeGreaterThan(0);
      for (const regency of regencies) {
        expect(regency.province_id).toBe("32");
        expect(regency).toHaveProperty("id");
        expect(regency).toHaveProperty("name");
      }
    });

    it("returns empty array for non-existent province", async () => {
      const regencies = await getRegencies("99");
      expect(regencies).toEqual([]);
    });
  });

  describe("getDistricts", () => {
    it("returns districts for a valid regency", async () => {
      const districts = await getDistricts("3201");
      expect(districts.length).toBeGreaterThan(0);
      for (const district of districts) {
        expect(district.regency_id).toBe("3201");
        expect(district).toHaveProperty("id");
        expect(district).toHaveProperty("name");
      }
    });

    it("returns empty array for non-existent regency", async () => {
      const districts = await getDistricts("9999");
      expect(districts).toEqual([]);
    });
  });

  describe("getVillages", () => {
    it("returns villages for a valid district", async () => {
      const villages = await getVillages("320101");
      expect(villages.length).toBeGreaterThan(0);
      for (const village of villages) {
        expect(village.district_id).toBe("320101");
        expect(village).toHaveProperty("id");
        expect(village).toHaveProperty("name");
      }
    });

    it("returns empty array for non-existent district", async () => {
      const villages = await getVillages("999999");
      expect(villages).toEqual([]);
    });
  });
});
