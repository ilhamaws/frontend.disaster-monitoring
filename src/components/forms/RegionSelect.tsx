"use client";

import { useState, useEffect } from "react";
import type { Province, Regency, District, Village } from "@/types/regions";
import {
  getProvinces,
  getRegencies,
  getDistricts,
  getVillages,
} from "@/services/region-service";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Combobox } from "@/components/shared/Combobox";
import { cn } from "@/lib/utils";

interface RegionSelectProps {
  provinceValue?: string;
  regencyValue?: string;
  districtValue?: string;
  villageValue?: string;
  onProvinceChange: (provinceId: string, provinceName: string) => void;
  onRegencyChange: (regencyId: string, regencyName: string) => void;
  onDistrictChange: (districtId: string, districtName: string) => void;
  onVillageChange?: (villageId: string, villageName: string) => void;
  showVillage?: boolean;
  className?: string;
}

export function RegionSelect({
  provinceValue,
  regencyValue,
  districtValue,
  villageValue,
  onProvinceChange,
  onRegencyChange,
  onDistrictChange,
  onVillageChange,
  showVillage = false,
  className,
}: RegionSelectProps) {
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [regencies, setRegencies] = useState<Regency[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [villages, setVillages] = useState<Village[]>([]);

  const [loadingProvinces, setLoadingProvinces] = useState(true);
  const [loadingRegencies, setLoadingRegencies] = useState(false);
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [loadingVillages, setLoadingVillages] = useState(false);

  // Load provinces on mount
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => setLoadingProvinces(true));
    getProvinces()
      .then((data) => {
        if (!cancelled) setProvinces(data);
      })
      .finally(() => {
        if (!cancelled) setLoadingProvinces(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Load regencies when province changes
  useEffect(() => {
    if (!provinceValue) return;
    let cancelled = false;
    queueMicrotask(() => setLoadingRegencies(true));
    getRegencies(provinceValue)
      .then((data) => {
        if (!cancelled) setRegencies(data);
      })
      .finally(() => {
        if (!cancelled) setLoadingRegencies(false);
      });
    return () => {
      cancelled = true;
    };
  }, [provinceValue]);

  // Clear regencies when province is cleared
  const prevProvinceValue = provinceValue;
  useEffect(() => {
    if (!prevProvinceValue) {
      queueMicrotask(() => setRegencies([]));
    }
  }, [prevProvinceValue]);

  // Load districts when regency changes
  useEffect(() => {
    if (!regencyValue) return;
    let cancelled = false;
    queueMicrotask(() => setLoadingDistricts(true));
    getDistricts(regencyValue)
      .then((data) => {
        if (!cancelled) setDistricts(data);
      })
      .finally(() => {
        if (!cancelled) setLoadingDistricts(false);
      });
    return () => {
      cancelled = true;
    };
  }, [regencyValue]);

  // Clear districts when regency is cleared
  const prevRegencyValue = regencyValue;
  useEffect(() => {
    if (!prevRegencyValue) {
      queueMicrotask(() => setDistricts([]));
    }
  }, [prevRegencyValue]);

  // Load villages when district changes (if showVillage)
  useEffect(() => {
    if (!showVillage || !districtValue) return;
    let cancelled = false;
    queueMicrotask(() => setLoadingVillages(true));
    getVillages(districtValue)
      .then((data) => {
        if (!cancelled) setVillages(data);
      })
      .finally(() => {
        if (!cancelled) setLoadingVillages(false);
      });
    return () => {
      cancelled = true;
    };
  }, [districtValue, showVillage]);

  // Clear villages when district is cleared
  const prevDistrictValue = districtValue;
  useEffect(() => {
    if (!prevDistrictValue || !showVillage) {
      queueMicrotask(() => setVillages([]));
    }
  }, [prevDistrictValue, showVillage]);

  const handleProvinceChange = (value: string) => {
    if (!value) {
      onProvinceChange("", "");
      onRegencyChange("", "");
      onDistrictChange("", "");
      onVillageChange?.("", "");
      return;
    }
    const province = provinces.find((p) => p.id === value);
    if (province) {
      onProvinceChange(province.id, province.name);
      // Clear child selections
      onRegencyChange("", "");
      onDistrictChange("", "");
      onVillageChange?.("", "");
    }
  };

  const handleRegencyChange = (value: string) => {
    if (!value) {
      onRegencyChange("", "");
      onDistrictChange("", "");
      onVillageChange?.("", "");
      return;
    }
    const regency = regencies.find((r) => r.id === value);
    if (regency) {
      onRegencyChange(regency.id, regency.name);
      // Clear child selections
      onDistrictChange("", "");
      onVillageChange?.("", "");
    }
  };

  const handleDistrictChange = (value: string | null) => {
    if (!value) return;
    const district = districts.find((d) => d.id === value);
    if (district) {
      onDistrictChange(district.id, district.name);
      // Clear child selections
      onVillageChange?.("", "");
    }
  };

  const handleVillageChange = (value: string | null) => {
    if (!value) return;
    const village = villages.find((v) => v.id === value);
    if (village) {
      onVillageChange?.(village.id, village.name);
    }
  };

  const provinceOptions = provinces.map((p) => ({
    label: p.name,
    value: p.id,
  }));

  const regencyOptions = regencies.map((r) => ({
    label: r.name,
    value: r.id,
  }));

  return (
    <div className={cn("grid grid-cols-2 gap-4 lg:grid-cols-4", className)}>
      {/* Province - Combobox */}
      <div className="flex flex-col gap-1.5">
        <Label>Provinsi</Label>
        <Combobox
          options={provinceOptions}
          value={provinceValue || ""}
          onChange={handleProvinceChange}
          placeholder={loadingProvinces ? "Memuat..." : "Pilih Provinsi"}
          searchPlaceholder="Cari provinsi..."
          disabled={loadingProvinces}
        />
      </div>

      {/* Regency - Combobox */}
      <div className="flex flex-col gap-1.5">
        <Label>Kota/Kabupaten</Label>
        <Combobox
          options={regencyOptions}
          value={regencyValue || ""}
          onChange={handleRegencyChange}
          placeholder={loadingRegencies ? "Memuat..." : "Pilih Kota/Kabupaten"}
          searchPlaceholder="Cari kota/kabupaten..."
          disabled={!provinceValue || loadingRegencies}
        />
      </div>

      {/* District - Regular Select */}
      <div className="flex flex-col gap-1.5">
        <Label>Kecamatan</Label>
        <Select
          value={districtValue || ""}
          onValueChange={handleDistrictChange}
          disabled={!regencyValue || loadingDistricts}
        >
          <SelectTrigger className="w-full">
            <SelectValue
              placeholder={loadingDistricts ? "Memuat..." : "Pilih Kecamatan"}
            />
          </SelectTrigger>
          <SelectContent>
            {districts.map((district) => (
              <SelectItem key={district.id} value={district.id}>
                {district.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Village (optional) - Regular Select */}
      {showVillage && (
        <div className="flex flex-col gap-1.5">
          <Label>Desa/Kelurahan</Label>
          <Select
            value={villageValue || ""}
            onValueChange={handleVillageChange}
            disabled={!districtValue || loadingVillages}
          >
            <SelectTrigger className="w-full">
              <SelectValue
                placeholder={
                  loadingVillages ? "Memuat..." : "Pilih Desa/Kelurahan"
                }
              />
            </SelectTrigger>
            <SelectContent>
              {villages.map((village) => (
                <SelectItem key={village.id} value={village.id}>
                  {village.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
}
