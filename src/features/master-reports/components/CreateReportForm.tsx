"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CoordinatePicker } from "@/components/maps/CoordinatePicker";
import { ImageUploader } from "@/components/shared/ImageUploader";
import type { UploadedImage } from "@/components/shared/ImageUploader";
import { RegionSelect } from "@/components/forms/RegionSelect";
import { useCreateReport } from "@/features/master-reports/hooks/use-reports";
import { useAuthStore } from "@/stores/auth-store";
import type { Coordinates } from "@/types/common";

const createReportSchema = z.object({
  title: z.string().min(10, "Judul minimal 10 karakter"),
  disasterType: z.enum(
    [
      "flood",
      "earthquake",
      "landslide",
      "fire",
      "tsunami",
      "volcanic_eruption",
      "drought",
      "storm",
    ],
    { error: "Pilih jenis bencana" },
  ),
  province: z.string().min(1, "Pilih provinsi"),
  city: z.string().min(1, "Pilih kota/kabupaten"),
  district: z.string().min(1, "Pilih kecamatan"),
  village: z.string().optional(),
  address: z.string().min(5, "Alamat minimal 5 karakter"),
  latitude: z.number({ error: "Pilih lokasi pada peta" }),
  longitude: z.number({ error: "Pilih lokasi pada peta" }),
  operationRadius: z
    .number()
    .min(100, "Radius minimal 100 meter")
    .max(10000, "Radius maksimal 10000 meter"),
  description: z.string().min(10, "Deskripsi minimal 10 karakter"),
});

type CreateReportFormData = z.infer<typeof createReportSchema>;

const DISASTER_TYPE_OPTIONS = [
  { value: "flood", label: "Banjir" },
  { value: "earthquake", label: "Gempa Bumi" },
  { value: "landslide", label: "Tanah Longsor" },
  { value: "fire", label: "Kebakaran" },
  { value: "tsunami", label: "Tsunami" },
  { value: "volcanic_eruption", label: "Erupsi Gunung Berapi" },
  { value: "drought", label: "Kekeringan" },
  { value: "storm", label: "Badai" },
];

export function CreateReportForm() {
  const router = useRouter();
  const createReport = useCreateReport();
  const user = useAuthStore((state) => state.user);

  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [initialCenter, setInitialCenter] = useState<Coordinates | undefined>(
    undefined,
  );
  const [mainImages, setMainImages] = useState<UploadedImage[]>([]);
  const [supportingImages, setSupportingImages] = useState<UploadedImage[]>([]);

  // Auto-detect user's location for initial map center
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setInitialCenter({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        () => {
          // Silently fail - will use default Jakarta center
        },
        { enableHighAccuracy: true, timeout: 10000 },
      );
    }
  }, []);

  // Region state
  const [provinceId, setProvinceId] = useState("");
  const [regencyId, setRegencyId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [villageId, setVillageId] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CreateReportFormData>({
    resolver: zodResolver(createReportSchema),
    defaultValues: {
      title: "",
      province: "",
      city: "",
      district: "",
      village: "",
      address: "",
      operationRadius: 500,
      description: "",
    },
  });

  const watchedRadius = watch("operationRadius");

  const handleCoordinateChange = (coords: Coordinates) => {
    setCoordinates(coords);
    setValue("latitude", coords.latitude, { shouldValidate: true });
    setValue("longitude", coords.longitude, { shouldValidate: true });
  };

  const handleProvinceChange = (id: string, name: string) => {
    setProvinceId(id);
    setValue("province", name, { shouldValidate: true });
    // Clear child values
    setRegencyId("");
    setDistrictId("");
    setVillageId("");
    setValue("city", "", { shouldValidate: false });
    setValue("district", "", { shouldValidate: false });
    setValue("village", "", { shouldValidate: false });
  };

  const handleRegencyChange = (id: string, name: string) => {
    setRegencyId(id);
    setValue("city", name, { shouldValidate: true });
    // Clear child values
    setDistrictId("");
    setVillageId("");
    setValue("district", "", { shouldValidate: false });
    setValue("village", "", { shouldValidate: false });
  };

  const handleDistrictChange = (id: string, name: string) => {
    setDistrictId(id);
    setValue("district", name, { shouldValidate: true });
    // Clear child values
    setVillageId("");
    setValue("village", "", { shouldValidate: false });
  };

  const handleVillageChange = (id: string, name: string) => {
    setVillageId(id);
    setValue("village", name, { shouldValidate: false });
  };

  const onSubmit = async (data: CreateReportFormData) => {
    if (!user) {
      toast.error("Anda harus login terlebih dahulu");
      return;
    }

    try {
      await createReport.mutateAsync({
        title: data.title,
        disasterType: data.disasterType,
        province: data.province,
        city: data.city,
        district: data.district,
        village: data.village,
        address: data.address,
        coordinates: {
          latitude: data.latitude,
          longitude: data.longitude,
        },
        operationRadius: data.operationRadius,
        description: data.description,
        mainImage: "",
        supportingImages: [],
        createdBy: user.id,
      });

      toast.success("Laporan berhasil dibuat");
      router.push("/reports");
    } catch {
      toast.error("Gagal membuat laporan. Silakan coba lagi.");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* Section 1: Informasi Dasar */}
      <section className="space-y-4">
        <h3 className="text-base font-medium text-foreground">
          Informasi Dasar
        </h3>

        <div className="space-y-1.5">
          <Label htmlFor="title">Judul Laporan</Label>
          <Input
            id="title"
            placeholder="Masukkan judul laporan (minimal 10 karakter)"
            {...register("title")}
            aria-invalid={!!errors.title}
          />
          {errors.title && (
            <p className="text-sm text-destructive">{errors.title.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="disasterType">Jenis Bencana</Label>
          <Select
            onValueChange={(value) => {
              if (value) {
                setValue(
                  "disasterType",
                  value as CreateReportFormData["disasterType"],
                  {
                    shouldValidate: true,
                  },
                );
              }
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Pilih jenis bencana" />
            </SelectTrigger>
            <SelectContent>
              {DISASTER_TYPE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.disasterType && (
            <p className="text-sm text-destructive">
              {errors.disasterType.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="description">Deskripsi</Label>
          <Textarea
            id="description"
            placeholder="Deskripsikan situasi bencana (minimal 10 karakter)"
            rows={4}
            {...register("description")}
            aria-invalid={!!errors.description}
          />
          {errors.description && (
            <p className="text-sm text-destructive">
              {errors.description.message}
            </p>
          )}
        </div>
      </section>

      <Separator />

      {/* Section 2: Lokasi */}
      <section className="space-y-4">
        <h3 className="text-base font-medium text-foreground">Lokasi</h3>

        <RegionSelect
          provinceValue={provinceId}
          regencyValue={regencyId}
          districtValue={districtId}
          villageValue={villageId}
          onProvinceChange={handleProvinceChange}
          onRegencyChange={handleRegencyChange}
          onDistrictChange={handleDistrictChange}
          onVillageChange={handleVillageChange}
          showVillage
          className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
        />
        {(errors.province || errors.city || errors.district) && (
          <div className="space-y-1">
            {errors.province && (
              <p className="text-sm text-destructive">
                {errors.province.message}
              </p>
            )}
            {errors.city && (
              <p className="text-sm text-destructive">{errors.city.message}</p>
            )}
            {errors.district && (
              <p className="text-sm text-destructive">
                {errors.district.message}
              </p>
            )}
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="address">Alamat Lengkap</Label>
          <Input
            id="address"
            placeholder="Masukkan alamat lengkap lokasi bencana"
            {...register("address")}
            aria-invalid={!!errors.address}
          />
          {errors.address && (
            <p className="text-sm text-destructive">{errors.address.message}</p>
          )}
        </div>
      </section>

      <Separator />

      {/* Section 3: Koordinat & Radius */}
      <section className="space-y-4">
        <h3 className="text-base font-medium text-foreground">
          Koordinat & Radius Operasi
        </h3>

        <div className="space-y-2">
          <Label>Pilih Lokasi pada Peta</Label>
          <CoordinatePicker
            value={coordinates}
            onChange={handleCoordinateChange}
            radius={watchedRadius || 500}
            center={initialCenter}
            className="h-[300px] rounded-lg overflow-hidden border border-border"
          />
          {coordinates && (
            <p className="text-xs text-muted-foreground">
              Koordinat: {coordinates.latitude.toFixed(6)},{" "}
              {coordinates.longitude.toFixed(6)}
            </p>
          )}
          {(errors.latitude || errors.longitude) && (
            <p className="text-sm text-destructive">
              {errors.latitude?.message || errors.longitude?.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="operationRadius">Radius Operasi (meter)</Label>
          <div className="flex items-center gap-4">
            <Input
              id="operationRadius"
              type="number"
              min={100}
              max={10000}
              step={100}
              className="max-w-[200px]"
              {...register("operationRadius", { valueAsNumber: true })}
              aria-invalid={!!errors.operationRadius}
            />
            <input
              type="range"
              min={100}
              max={10000}
              step={100}
              className="flex-1 accent-primary"
              onChange={(e) => {
                const val = Number(e.target.value);
                setValue("operationRadius", val, { shouldValidate: true });
                // Also update the number input
                const numInput = document.getElementById(
                  "operationRadius",
                ) as HTMLInputElement;
                if (numInput) numInput.value = String(val);
              }}
              defaultValue={500}
            />
          </div>
          {errors.operationRadius && (
            <p className="text-sm text-destructive">
              {errors.operationRadius.message}
            </p>
          )}
        </div>
      </section>

      <Separator />

      {/* Section 4: Gambar */}
      <section className="space-y-4">
        <h3 className="text-base font-medium text-foreground">Gambar</h3>

        <div className="space-y-1.5">
          <Label>Gambar Utama</Label>
          <ImageUploader
            value={mainImages}
            onChange={setMainImages}
            maxFiles={1}
            maxSizeMB={2}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Gambar Pendukung</Label>
          <ImageUploader
            value={supportingImages}
            onChange={setSupportingImages}
            maxFiles={5}
            maxSizeMB={2}
          />
          <p className="text-xs text-muted-foreground">
            Maksimal 5 gambar, masing-masing maksimal 2MB
          </p>
        </div>
      </section>

      <Separator />

      {/* Submit */}
      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={isSubmitting || createReport.isPending}
          className="min-w-[160px]"
        >
          {(isSubmitting || createReport.isPending) && (
            <Loader2 className="mr-2 size-4 animate-spin" />
          )}
          Buat Laporan
        </Button>
      </div>
    </form>
  );
}
