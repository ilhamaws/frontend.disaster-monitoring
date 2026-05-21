import type { Province, Regency, District, Village } from "@/types/regions";

export async function getProvinces(): Promise<Province[]> {
  const data = await import("@/data/regions/provinces.json");
  return data.default as Province[];
}

export async function getRegencies(provinceId: string): Promise<Regency[]> {
  try {
    const data = await import(`@/data/regions/regencies/${provinceId}.json`);
    return data.default as Regency[];
  } catch {
    return [];
  }
}

export async function getDistricts(regencyId: string): Promise<District[]> {
  try {
    const data = await import(`@/data/regions/districts/${regencyId}.json`);
    return data.default as District[];
  } catch {
    return [];
  }
}

export async function getVillages(districtId: string): Promise<Village[]> {
  try {
    const data = await import(`@/data/regions/villages/${districtId}.json`);
    return data.default as Village[];
  } catch {
    return [];
  }
}
