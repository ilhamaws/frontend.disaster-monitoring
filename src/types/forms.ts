import type { DisasterType, TicketPriority, UserRole } from "./enums";
import type { Permission } from "./permissions";
import type { Coordinates } from "./common";

export interface CreateMasterReportInput {
  title: string; // min 10 chars
  disasterType: DisasterType;
  province: string;
  city: string;
  district: string;
  village?: string;
  address: string;
  coordinates: Coordinates;
  operationRadius: number;
  mainImage: File | null;
  supportingImages: File[]; // max 5, max 2MB each
  description: string;
}

export interface CreateTicketInput {
  title: string; // min 5 chars
  description: string;
  assigneeId: string;
  priority: TicketPriority;
  estimatedCost?: number;
  dueDate?: string;
}

export interface UploadProgressInput {
  progress: number; // 0-100, 5% increments
  notes: string;
  photos: File[]; // 1-5 photos, max 2MB each
  coordinates: Coordinates;
}

export interface CreateUserInput {
  name: string; // min 3 chars
  email: string; // valid email
  password: string; // min 8 chars
  role: UserRole;
  permissions: Permission[]; // custom permissions override
  status: "active" | "inactive";
}
