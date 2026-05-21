# Design Document: BNPB Disaster Reporting Frontend

## Overview

This document describes the technical design for the BNPB Disaster Progress Reporting Frontend Web Application. The system is a Next.js App Router application providing disaster monitoring dashboards, report management, ticket workflows, and field progress tracking — all powered by mock services and localStorage persistence.

The application serves four user roles (Superadmin, Admin, Mandor, Field Officer) with distinct workflows optimized for their devices: desktop dashboards for administrators and mobile-first interfaces for field officers.

### Key Design Decisions

1. **Next.js App Router with Route Groups** — Organize routes by authentication state and role access using route groups `(auth)` and `(dashboard)`.
2. **Feature-based module organization** — Each domain (auth, master-reports, tickets, etc.) encapsulates its own components, hooks, and services.
3. **Mock Service Layer with TanStack Query** — All data access goes through async mock services that simulate real API behavior, making future backend integration straightforward.
4. **Zustand for client state, TanStack Query for server state** — Clear separation between UI/auth state (Zustand) and data state (TanStack Query).
5. **Dynamic imports for heavy components** — Maps and charts are lazy-loaded to optimize initial bundle size.
6. **Hybrid Permission System (Role + Custom Permissions)** — Beyond role-based access, the system supports granular custom permissions (e.g., `canSeeBudget`, `canExportData`) that can be dynamically assigned per user. This prepares the architecture for future dynamic permission management from the backend.
7. **Static JSON for Indonesian Administrative Regions** — Province, city, district, and village data sourced from [emsifa/api-wilayah-indonesia](https://github.com/emsifa/api-wilayah-indonesia) (based on Kemendagri data), stored as static JSON files for cascading dropdown selects.

---

## Architecture

### High-Level Architecture Diagram

```mermaid
graph TB
    subgraph "Browser"
        subgraph "Next.js App Router"
            Layout[Root Layout]
            AuthLayout["(auth) Layout"]
            DashLayout["(dashboard) Layout"]
        end

        subgraph "Feature Modules"
            AuthModule[Auth Module]
            DashboardModule[Dashboard Module]
            ReportsModule[Master Reports Module]
            TicketsModule[Tickets Module]
            UsersModule[Users Module]
            AuditModule[Audit Log Module]
        end

        subgraph "Shared Layer"
            Components[UI Components]
            Hooks[Custom Hooks]
            Stores[Zustand Stores]
        end

        subgraph "Data Layer"
            TQ[TanStack Query]
            MockServices[Mock Services]
            LS[localStorage]
        end
    end

    Layout --> AuthLayout
    Layout --> DashLayout
    DashLayout --> DashboardModule
    DashLayout --> ReportsModule
    DashLayout --> TicketsModule
    DashLayout --> UsersModule
    DashLayout --> AuditModule
    AuthLayout --> AuthModule

    DashboardModule --> TQ
    ReportsModule --> TQ
    TicketsModule --> TQ
    UsersModule --> TQ
    AuditModule --> TQ

    TQ --> MockServices
    MockServices --> LS

    AuthModule --> Stores
    DashboardModule --> Components
    ReportsModule --> Components
```

### Routing Structure

```mermaid
graph LR
    subgraph "Public Routes"
        Login["/login"]
    end

    subgraph "Protected Routes (dashboard)"
        Dashboard["/dashboard"]
        Province["/dashboard/province/[id]"]
        Reports["/reports"]
        CreateReport["/reports/create"]
        ReportDetail["/reports/[id]"]
        Tickets["/tickets/[id]"]
        TicketProgress["/tickets/[id]/progress"]
        Users["/users"]
        AuditLog["/audit-log"]
    end
```

### Route Access Matrix

| Route                    | Superadmin | Admin | Mandor | Field Officer |
| ------------------------ | ---------- | ----- | ------ | ------------- |
| /dashboard               | ✓          | ✓     | ✓      | ✗             |
| /dashboard/province/[id] | ✓          | ✓     | ✓      | ✗             |
| /reports                 | ✓          | ✓     | ✓      | ✓             |
| /reports/create          | ✓          | ✗     | ✓      | ✓             |
| /reports/[id]            | ✓          | ✓     | ✓      | ✓             |
| /tickets/[id]            | ✓          | ✓     | ✓      | ✓             |
| /tickets/[id]/progress   | ✗          | ✗     | ✗      | ✓             |
| /users                   | ✓          | ✗     | ✗      | ✗             |
| /audit-log               | ✓          | ✓     | ✗      | ✗             |

---

## Components and Interfaces

### Component Hierarchy

```mermaid
graph TB
    RootLayout[RootLayout]
    RootLayout --> ThemeProvider
    RootLayout --> QueryProvider[QueryClientProvider]
    RootLayout --> ToastProvider[Toaster]

    subgraph "Auth Layout"
        LoginPage[LoginPage]
        LoginForm[LoginForm]
    end

    subgraph "Dashboard Layout"
        DashLayout2[DashboardLayout]
        DashLayout2 --> Sidebar
        DashLayout2 --> Header
        DashLayout2 --> MobileNav[MobileBottomNav]
        DashLayout2 --> MobileDrawer[MobileDrawer]
    end

    subgraph "Dashboard Pages"
        NationalDash[DashboardNasional]
        NationalDash --> SummaryWidgets
        NationalDash --> IndonesiaHeatmap
        NationalDash --> ProvinceTable
        NationalDash --> DisasterChart
        NationalDash --> RecentActivities
    end

    subgraph "Report Pages"
        ReportList[MasterReportList]
        ReportList --> DataTable[TanStackDataTable]
        ReportList --> MapView[ReportMapView]
        ReportList --> FilterPanel

        ReportCreate[CreateMasterReport]
        ReportCreate --> ReportForm
        ReportCreate --> CoordinatePicker
        ReportCreate --> ImageUploader

        ReportDetail[MasterReportDetail]
        ReportDetail --> ReportInfo
        ReportDetail --> ReportMap
        ReportDetail --> StatusTimeline
        ReportDetail --> KanbanBoard
        ReportDetail --> AttachmentGallery
    end

    subgraph "Ticket Pages"
        TicketDetail2[TicketDetail]
        TicketDetail2 --> TicketInfo
        TicketDetail2 --> ProgressHistory
        TicketDetail2 --> ActivityTimeline2[ActivityTimeline]

        ProgressUpload[UploadProgress]
        ProgressUpload --> ProgressSlider
        ProgressUpload --> PhotoCapture
        ProgressUpload --> GPSCapture
        ProgressUpload --> MiniMap
    end
```

### Key Shared Components

| Component          | Purpose                                 | Props Interface                                                   |
| ------------------ | --------------------------------------- | ----------------------------------------------------------------- | --------- | ------ |
| `DataTable`        | Reusable TanStack Table wrapper         | `columns, data, pagination, filters, onRowClick`                  |
| `CoordinatePicker` | Leaflet map for selecting coordinates   | `value, onChange, radius?, center?`                               |
| `IndonesiaHeatmap` | Choropleth map of Indonesia             | `data: ProvinceStats[], onProvinceClick`                          |
| `KanbanBoard`      | Drag-and-drop ticket board              | `tickets: Ticket[], onMove, columns`                              |
| `ImageUploader`    | Drag-and-drop image upload with preview | `value, onChange, maxFiles, maxSize`                              |
| `StatusBadge`      | Colored badge for status display        | `status, variant: 'report'                                        | 'ticket'` |
| `FilterPanel`      | Composable filter controls              | `filters: FilterConfig[], values, onChange`                       |
| `PermissionGate`   | Conditional render by role/permission   | `roles?: Role[], permissions?: Permission[], children, fallback?` |
| `LoadingSkeleton`  | Skeleton placeholder                    | `variant: 'card'                                                  | 'table'   | 'map'` |

### Component Interfaces (TypeScript)

```typescript
// CoordinatePicker
interface CoordinatePickerProps {
  value: Coordinates | null;
  onChange: (coords: Coordinates) => void;
  radius?: number; // operation radius in meters
  center?: Coordinates; // initial map center
  zoom?: number;
  className?: string;
}

// KanbanBoard
interface KanbanBoardProps {
  tickets: Ticket[];
  columns: TicketStatus[];
  onMove: (ticketId: string, newStatus: TicketStatus) => void;
  onTicketClick: (ticketId: string) => void;
  readonly?: boolean;
}

// ImageUploader
interface ImageUploaderProps {
  value: UploadedImage[];
  onChange: (images: UploadedImage[]) => void;
  maxFiles: number;
  maxSizeMB: number;
  accept?: string[];
  enableCamera?: boolean;
}

// DataTable
interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  pageSize?: number;
  searchable?: boolean;
  searchPlaceholder?: string;
  onRowClick?: (row: T) => void;
  filters?: FilterConfig[];
  loading?: boolean;
}
```

---

## Data Models

### Core Entity Types

```typescript
// === Permission System ===

/**
 * Custom Permission System
 *
 * Beyond role-based access, users can have granular custom permissions
 * that are dynamically assignable. This enables fine-grained access control
 * that can be managed from the backend in the future.
 *
 * Architecture:
 * - Each user has a `role` (coarse access) AND a `permissions` array (fine-grained)
 * - Default permissions are derived from role but can be overridden per user
 * - UI components use `hasPermission('canSeeBudget')` checks
 * - PermissionGate component supports both role AND permission checks
 */

type Permission =
  | "canSeeBudget"
  | "canExportData"
  | "canManageAllProvinces"
  | "canViewSensitiveData"
  | "canBulkAssign"
  | "canDeleteReports"
  | "canOverrideGPS"
  | "canEditClosedReports"
  | "canManagePermissions"
  | "canViewAnalytics";

// Default permissions per role (can be overridden per user)
const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  superadmin: [
    "canSeeBudget",
    "canExportData",
    "canManageAllProvinces",
    "canViewSensitiveData",
    "canBulkAssign",
    "canDeleteReports",
    "canOverrideGPS",
    "canEditClosedReports",
    "canManagePermissions",
    "canViewAnalytics",
  ],
  admin: [
    "canSeeBudget",
    "canExportData",
    "canManageAllProvinces",
    "canViewSensitiveData",
    "canViewAnalytics",
  ],
  mandor: ["canSeeBudget", "canBulkAssign"],
  field_officer: [],
};

// === Enums ===

type UserRole = "superadmin" | "admin" | "mandor" | "field_officer";

type MasterReportStatus =
  | "draft"
  | "pending_verification"
  | "active"
  | "completed"
  | "closed"
  | "reopened";

type TicketStatus = "todo" | "in_progress" | "on_review" | "revision" | "done";

type TicketPriority = "low" | "medium" | "high" | "critical";

type DisasterType =
  | "flood"
  | "earthquake"
  | "landslide"
  | "fire"
  | "tsunami"
  | "volcanic_eruption"
  | "drought"
  | "storm";

type AuditAction =
  | "create"
  | "update"
  | "delete"
  | "approval"
  | "status_change"
  | "login"
  | "logout";

// === Core Entities ===

interface User {
  id: string;
  name: string;
  email: string;
  password: string; // hashed mock
  role: UserRole;
  permissions: Permission[]; // custom granular permissions
  status: "active" | "inactive";
  avatarUrl?: string;
  createdAt: string; // ISO 8601
  updatedAt: string;
}

interface Coordinates {
  latitude: number;
  longitude: number;
}

interface MasterReport {
  id: string;
  title: string;
  disasterType: DisasterType;
  province: string;
  provinceId: string;
  city: string;
  district: string;
  village?: string;
  address: string;
  coordinates: Coordinates;
  operationRadius: number; // meters
  status: MasterReportStatus;
  mainImage: string; // base64 or data URL
  supportingImages: string[];
  description: string;
  createdBy: string; // user ID
  createdAt: string;
  updatedAt: string;
}

interface Ticket {
  id: string;
  masterReportId: string;
  title: string;
  description: string;
  assigneeId: string; // field officer user ID
  status: TicketStatus;
  priority: TicketPriority;
  progress: number; // 0-100
  estimatedCost?: number;
  dueDate?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface TicketProgress {
  id: string;
  ticketId: string;
  progress: number; // 0-100, 5% increments
  notes: string;
  photos: string[]; // base64 or data URLs
  coordinates: Coordinates;
  gpsValid: boolean; // result of GPS validation
  createdBy: string;
  createdAt: string;
}

interface AuditLogEntry {
  id: string;
  userId: string;
  userName: string;
  action: AuditAction;
  entityType: "master_report" | "ticket" | "ticket_progress" | "user";
  entityId: string;
  entityName: string;
  details: Record<string, unknown>;
  previousValue?: Record<string, unknown>;
  newValue?: Record<string, unknown>;
  timestamp: string;
}

interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "assignment" | "status_change" | "revision" | "verification";
  entityType: string;
  entityId: string;
  read: boolean;
  createdAt: string;
}

// === Dashboard Types ===

interface ProvinceStats {
  provinceId: string;
  provinceName: string;
  disasterCount: number;
  activeTickets: number;
  completedTickets: number;
  totalBudget: number;
  completionRate: number;
}

interface DashboardSummary {
  totalActiveDisasters: number;
  totalActiveTickets: number;
  totalCompletedTickets: number;
  totalOngoingBudget: number;
}

interface DisasterCategoryStats {
  type: DisasterType;
  count: number;
  percentage: number;
}

// === Form Schemas (Zod) ===

interface CreateMasterReportInput {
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

interface CreateTicketInput {
  title: string; // min 5 chars
  description: string;
  assigneeId: string;
  priority: TicketPriority;
  estimatedCost?: number;
  dueDate?: string;
}

interface UploadProgressInput {
  progress: number; // 0-100, 5% increments
  notes: string;
  photos: File[]; // 1-5 photos, max 2MB each
  coordinates: Coordinates;
}

interface CreateUserInput {
  name: string; // min 3 chars
  email: string; // valid email
  password: string; // min 8 chars
  role: UserRole;
  permissions: Permission[]; // custom permissions override
  status: "active" | "inactive";
}
```

### State Management Architecture

```mermaid
graph TB
    subgraph "Zustand Stores (Client State)"
        AuthStore[Auth Store<br/>user, token, permissions,<br/>login, logout, hasPermission]
        UIStore[UI Store<br/>sidebar, theme, modals]
        NotifStore[Notification Store<br/>notifications, unreadCount]
    end

    subgraph "TanStack Query (Server State)"
        ReportsQuery[Reports Queries<br/>list, detail, create, update]
        TicketsQuery[Tickets Queries<br/>list, detail, status]
        DashQuery[Dashboard Queries<br/>summary, province, heatmap]
        UsersQuery[Users Queries<br/>list, create, update]
        AuditQuery[Audit Queries<br/>list, filter]
    end

    subgraph "Mock Services"
        AuthService[authService]
        ReportService[masterReportService]
        TicketService[ticketService]
        DashService[dashboardService]
        UserService[userService]
        AuditService[auditLogService]
    end

    subgraph "Persistence"
        LocalStorage[(localStorage)]
    end

    AuthStore --> LocalStorage
    UIStore --> LocalStorage
    NotifStore --> LocalStorage

    ReportsQuery --> ReportService
    TicketsQuery --> TicketService
    DashQuery --> DashService
    UsersQuery --> UserService
    AuditQuery --> AuditService

    ReportService --> LocalStorage
    TicketService --> LocalStorage
    DashService --> LocalStorage
    UserService --> LocalStorage
    AuditService --> LocalStorage
```

### Mock Service Interface

```typescript
// Base service pattern
interface MockServiceConfig {
  delay: { min: number; max: number }; // 200-500ms
}

// Master Report Service
interface MasterReportService {
  getAll(filters?: ReportFilters): Promise<PaginatedResult<MasterReport>>;
  getById(id: string): Promise<MasterReport>;
  create(input: CreateMasterReportInput): Promise<MasterReport>;
  updateStatus(
    id: string,
    status: MasterReportStatus,
    userId: string,
  ): Promise<MasterReport>;
  getByProvince(provinceId: string): Promise<MasterReport[]>;
}

// Ticket Service
interface TicketService {
  getByMasterReport(masterReportId: string): Promise<Ticket[]>;
  getById(id: string): Promise<Ticket>;
  create(input: CreateTicketInput, masterReportId: string): Promise<Ticket>;
  updateStatus(
    id: string,
    status: TicketStatus,
    userId: string,
  ): Promise<Ticket>;
  updateAssignee(
    id: string,
    assigneeId: string,
    userId: string,
  ): Promise<Ticket>;
}

// Ticket Progress Service
interface TicketProgressService {
  getByTicket(ticketId: string): Promise<TicketProgress[]>;
  create(
    input: UploadProgressInput,
    ticketId: string,
    userId: string,
  ): Promise<TicketProgress>;
  validateGPS(
    coords: Coordinates,
    masterReportCoords: Coordinates,
    radius: number,
  ): boolean;
}

// Dashboard Service
interface DashboardService {
  getSummary(): Promise<DashboardSummary>;
  getProvinceStats(): Promise<ProvinceStats[]>;
  getDisasterCategories(): Promise<DisasterCategoryStats[]>;
  getRecentActivities(limit: number): Promise<AuditLogEntry[]>;
  getHeatmapData(): Promise<ProvinceHeatmapData[]>;
}

// Paginated Result
interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Region Service (Indonesian Administrative Regions)
interface RegionService {
  getProvinces(): Promise<Province[]>;
  getRegencies(provinceId: string): Promise<Regency[]>;
  getDistricts(regencyId: string): Promise<District[]>;
  getVillages(districtId: string): Promise<Village[]>;
}

// Filter Types
interface ReportFilters {
  search?: string;
  province?: string;
  city?: string;
  disasterType?: DisasterType;
  status?: MasterReportStatus;
  priority?: TicketPriority;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}
```

### Status Transition Rules

```typescript
// Valid Master Report transitions
const REPORT_TRANSITIONS: Record<MasterReportStatus, MasterReportStatus[]> = {
  draft: ["pending_verification"],
  pending_verification: ["active"],
  active: ["completed"],
  completed: ["closed"],
  closed: ["reopened"],
  reopened: ["active"],
};

// Valid Ticket transitions
const TICKET_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  todo: ["in_progress"],
  in_progress: ["on_review"],
  on_review: ["done", "revision"],
  revision: ["on_review"],
  done: [],
};

// Role permissions for transitions
const REPORT_TRANSITION_ROLES: Record<string, UserRole[]> = {
  "draft->pending_verification": ["mandor", "field_officer"],
  "pending_verification->active": ["mandor"],
  "active->completed": ["mandor"],
  "completed->closed": ["mandor"],
  "closed->reopened": ["admin"],
  "reopened->active": ["mandor"],
};

const TICKET_TRANSITION_ROLES: Record<string, UserRole[]> = {
  "todo->in_progress": ["field_officer"],
  "in_progress->on_review": ["field_officer"],
  "on_review->done": ["mandor"],
  "on_review->revision": ["mandor"],
  "revision->on_review": ["field_officer"],
};
```

### GPS Validation Logic

```typescript
/**
 * Haversine formula to calculate distance between two coordinates.
 * Returns distance in meters.
 */
function calculateDistance(coord1: Coordinates, coord2: Coordinates): number {
  const R = 6371000; // Earth's radius in meters
  const dLat = toRadians(coord2.latitude - coord1.latitude);
  const dLon = toRadians(coord2.longitude - coord1.longitude);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(coord1.latitude)) *
      Math.cos(toRadians(coord2.latitude)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function validateGPS(
  uploadCoords: Coordinates,
  reportCoords: Coordinates,
  operationRadius: number,
): boolean {
  const distance = calculateDistance(uploadCoords, reportCoords);
  return distance <= operationRadius;
}
```

---

## Custom Permission System

### Architecture

The permission system uses a hybrid approach combining role-based access control (RBAC) with attribute-based custom permissions:

```mermaid
graph TB
    subgraph "Permission Resolution"
        User[User]
        User --> Role[Role: mandor]
        User --> CustomPerms[Custom Permissions<br/>canSeeBudget, canExportData]

        Role --> DefaultPerms[Default Role Permissions]

        DefaultPerms --> MergedPerms[Merged Permission Set]
        CustomPerms --> MergedPerms

        MergedPerms --> PermCheck{hasPermission check}
        PermCheck -->|granted| Allow[Render / Allow Action]
        PermCheck -->|denied| Deny[Hide / Block Action]
    end
```

### Permission Resolution Logic

```typescript
/**
 * Permission resolution:
 * 1. Start with default permissions for the user's role
 * 2. Merge with user-specific custom permissions (additive)
 * 3. Check if requested permission exists in merged set
 *
 * Future: Backend can override defaults and manage per-user permissions dynamically
 */

interface PermissionStore {
  // Get all effective permissions for current user
  getEffectivePermissions: () => Permission[];

  // Check single permission
  hasPermission: (permission: Permission) => boolean;

  // Check multiple permissions (AND logic)
  hasAllPermissions: (permissions: Permission[]) => boolean;

  // Check multiple permissions (OR logic)
  hasAnyPermission: (permissions: Permission[]) => boolean;
}

// Hook usage in components
function usePermission(permission: Permission): boolean;
function usePermissions(permissions: Permission[], mode: 'all' | 'any'): boolean;

// Component usage
<PermissionGate permissions={['canSeeBudget']}>
  <BudgetWidget />
</PermissionGate>

<PermissionGate roles={['mandor', 'admin']} permissions={['canExportData']}>
  <ExportButton />
</PermissionGate>
```

### Permission-Guarded UI Elements

| Permission              | UI Element                                    | Default Roles             |
| ----------------------- | --------------------------------------------- | ------------------------- |
| `canSeeBudget`          | Budget widgets, cost columns, financial stats | superadmin, admin, mandor |
| `canExportData`         | Export CSV/PDF buttons on tables              | superadmin, admin         |
| `canManageAllProvinces` | Province filter (vs. assigned province only)  | superadmin, admin         |
| `canViewSensitiveData`  | PII fields, detailed audit payloads           | superadmin, admin         |
| `canBulkAssign`         | Bulk ticket assignment action                 | superadmin, mandor        |
| `canDeleteReports`      | Delete button on master reports               | superadmin                |
| `canOverrideGPS`        | Override GPS validation warning               | superadmin                |
| `canEditClosedReports`  | Edit actions on closed reports                | superadmin                |
| `canManagePermissions`  | Permission editor in user management          | superadmin                |
| `canViewAnalytics`      | Analytics dashboard tab                       | superadmin, admin         |

---

## Indonesian Administrative Region Data

### Data Source

The application uses static JSON data from [emsifa/api-wilayah-indonesia](https://github.com/emsifa/api-wilayah-indonesia) which provides complete Indonesian administrative region data based on Kemendagri (Ministry of Home Affairs) records.

### Data Structure

```
src/
  data/
    regions/
      provinces.json          # 38 provinces
      regencies/
        11.json               # Cities/regencies in Aceh (province code 11)
        12.json               # Cities/regencies in Sumatera Utara
        ...
      districts/
        1101.json             # Districts in Kab. Aceh Selatan
        1102.json             # Districts in Kab. Aceh Tenggara
        ...
      villages/
        110101.json           # Villages in Kec. Bakongan
        ...
```

### Data Format

```typescript
// Province
interface Province {
  id: string; // "11", "12", "13", ...
  name: string; // "ACEH", "SUMATERA UTARA", ...
}

// Regency (Kota/Kabupaten)
interface Regency {
  id: string; // "1101", "1102", ...
  province_id: string;
  name: string; // "KAB. ACEH SELATAN", ...
}

// District (Kecamatan)
interface District {
  id: string; // "110101", "110102", ...
  regency_id: string;
  name: string; // "Bakongan", ...
}

// Village (Desa/Kelurahan)
interface Village {
  id: string; // "1101012001", ...
  district_id: string;
  name: string; // "Keude Bakongan", ...
}
```

### Cascading Dropdown Implementation

```typescript
// Region service for cascading selects
interface RegionService {
  getProvinces(): Promise<Province[]>;
  getRegencies(provinceId: string): Promise<Regency[]>;
  getDistricts(regencyId: string): Promise<District[]>;
  getVillages(districtId: string): Promise<Village[]>;
}

// Implementation uses dynamic imports to load only needed region files
// This keeps the initial bundle small while providing complete data
async function getRegencies(provinceId: string): Promise<Regency[]> {
  const data = await import(`@/data/regions/regencies/${provinceId}.json`);
  return data.default;
}
```

### Loading Strategy

- **Provinces**: Loaded eagerly (small file, ~38 entries)
- **Regencies**: Loaded on province selection (dynamic import)
- **Districts**: Loaded on regency selection (dynamic import)
- **Villages**: Loaded on district selection (dynamic import, optional field)

This approach ensures minimal bundle impact while providing complete administrative region data for the cascading dropdown selects in the Create Master Report form.

---

## Correctness Properties

_A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees._

### Property 1: Route access matches permission matrix

_For any_ user role and any application route, the access decision (allow/deny) should match the defined permission matrix — Superadmin has access to all routes, Admin to dashboards/reports/audit, Mandor to dashboards/reports/tickets, and Field Officer to reports/tickets/progress. Additionally, for any unauthenticated request to any protected route, the system should redirect to the login page.

**Validates: Requirements 1.4, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6**

### Property 2: Master report status transitions follow defined rules

_For any_ Master Report with a given status and any attempted target status, the transition should succeed if and only if the target status is in the valid transitions map (draft→pending_verification, pending_verification→active, active→completed, completed→closed, closed→reopened, reopened→active) AND the acting user has the required role for that transition. Invalid transitions should be rejected with an error.

**Validates: Requirements 9.1, 9.2, 9.3, 9.4, 9.5, 9.7**

### Property 3: Ticket status transitions follow defined rules

_For any_ Ticket with a given status and any attempted target status, the transition should succeed if and only if the target status is in the valid transitions map (todo→in_progress, in_progress→on_review, on_review→done|revision, revision→on_review) AND the acting user has the required role. Invalid transitions should be rejected.

**Validates: Requirements 12.1, 12.2, 12.3, 12.4, 12.5, 12.6**

### Property 4: GPS validation correctly computes Haversine distance

_For any_ two coordinate pairs (upload coordinates and master report coordinates) and any operation radius, the GPS validation function should return true if and only if the Haversine distance between the two points is less than or equal to the operation radius in meters.

**Validates: Requirements 13.8**

### Property 5: Report search returns only matching results

_For any_ search term and any collection of Master Reports, all returned results should contain the search term (case-insensitive) in at least one of: title, province, or city. No result should be returned that doesn't match the search term in any of these fields.

**Validates: Requirements 6.2**

### Property 6: Form validation schemas correctly accept and reject inputs

_For any_ input to the Master Report creation form, the Zod schema should accept the input if and only if: title has ≥10 characters, disaster type is valid, province/city/district/address are non-empty, coordinates are valid numbers, and operation radius is positive. Similarly, for any Ticket creation input, the schema should accept if and only if: title has ≥5 characters, description is non-empty, assignee is non-empty, and priority is valid.

**Validates: Requirements 7.2, 10.2**

### Property 7: Image upload validation enforces size and count constraints

_For any_ collection of image files submitted for upload: (a) if any single file exceeds 2MB, validation should reject with a size error; (b) if the total count exceeds 5, validation should reject with a count error; (c) for ticket progress uploads, if the count is 0, validation should reject with a minimum photo error. Valid collections (1-5 files, each ≤2MB) should be accepted.

**Validates: Requirements 7.7, 7.8, 13.4, 13.5, 13.6**

### Property 8: Status transitions generate audit log entries

_For any_ status transition (on either Master Report or Ticket), the system should create an audit log entry containing: the acting user's ID, a timestamp, the action type "status_change", the entity type and ID, and the previous and new status values.

**Validates: Requirements 9.6, 10.5, 12.7**

### Property 9: Pagination produces correct page boundaries

_For any_ list of N items and a page size of P, the paginated result should have exactly ⌈N/P⌉ total pages, each page (except possibly the last) should contain exactly P items, and the union of all pages should equal the original list with no duplicates or omissions.

**Validates: Requirements 6.8**

### Property 10: Heatmap color intensity is monotonic with disaster count

_For any_ two provinces where province A has a strictly higher disaster count than province B, the color intensity value assigned to province A should be greater than or equal to the color intensity assigned to province B.

**Validates: Requirements 20.5**

### Property 11: Custom permission resolution is additive and deterministic

_For any_ user with a given role and a set of custom permissions, the effective permission set should equal the union of the role's default permissions and the user's custom permissions. The `hasPermission` check should return true if and only if the queried permission exists in this effective set. Changing the user's role should update the default permissions accordingly while preserving custom permissions.

**Validates: Requirements 2.7, 2.8, 2.9, 2.10**

---

## Error Handling

### Error Categories and Strategies

| Category                 | Example                              | Strategy                                               |
| ------------------------ | ------------------------------------ | ------------------------------------------------------ |
| Form Validation          | Invalid email, short title           | Inline field errors + form summary via React Hook Form |
| Auth Errors              | Invalid credentials, expired session | Toast notification + redirect to login                 |
| Data Fetch Errors        | Mock service failure                 | TanStack Query error state with retry button           |
| Permission Errors        | Unauthorized route access            | Redirect to default page + toast warning               |
| File Upload Errors       | Oversized image, too many files      | Inline error below upload zone                         |
| Status Transition Errors | Invalid transition attempt           | Modal/toast with allowed transitions                   |
| GPS Validation Warning   | Outside operation radius             | Warning banner (non-blocking)                          |

### Error Handling Patterns

```typescript
// Global error boundary for unexpected errors
// app/error.tsx - Next.js error boundary
interface ErrorPageProps {
  error: Error;
  reset: () => void;
}

// TanStack Query global error handler
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
    mutations: {
      onError: (error) => {
        toast.error(getErrorMessage(error));
      },
    },
  },
});

// Form submission error handling pattern
async function handleSubmit(data: FormData) {
  try {
    await mutation.mutateAsync(data);
    toast.success("Saved successfully");
    router.push(redirectUrl);
  } catch (error) {
    if (error instanceof ValidationError) {
      // Set field-level errors
      Object.entries(error.fieldErrors).forEach(([field, message]) => {
        form.setError(field, { message });
      });
    } else {
      // Show generic error with retry
      toast.error("An unexpected error occurred. Please try again.");
    }
  }
}
```

### Loading States

- **Page-level**: Full-page skeleton matching the page layout
- **Component-level**: Skeleton placeholders for cards, tables, maps
- **Action-level**: Button loading spinner + disabled state during mutations
- **Map-level**: Gray placeholder with loading indicator while tiles load

---

## Testing Strategy

### Testing Approach

This project uses a dual testing approach:

1. **Property-based tests** (fast-check) — Verify universal properties across randomly generated inputs. Each property test runs a minimum of 100 iterations.
2. **Unit tests** (Vitest + React Testing Library) — Verify specific examples, edge cases, component rendering, and integration points.

### Property-Based Testing Configuration

- **Library**: [fast-check](https://github.com/dubzzz/fast-check) for TypeScript
- **Runner**: Vitest
- **Minimum iterations**: 100 per property
- **Tag format**: `Feature: bnpb-disaster-reporting-frontend, Property {number}: {title}`

### Test Organization

```
__tests__/
├── properties/
│   ├── route-access.property.test.ts        # Property 1
│   ├── report-transitions.property.test.ts  # Property 2
│   ├── ticket-transitions.property.test.ts  # Property 3
│   ├── gps-validation.property.test.ts      # Property 4
│   ├── report-search.property.test.ts       # Property 5
│   ├── form-validation.property.test.ts     # Property 6
│   ├── image-validation.property.test.ts    # Property 7
│   ├── audit-logging.property.test.ts       # Property 8
│   ├── pagination.property.test.ts          # Property 9
│   └── heatmap-color.property.test.ts       # Property 10
│       └── permission-resolution.property.test.ts # Property 11
├── unit/
│   ├── components/
│   │   ├── login-form.test.tsx
│   │   ├── coordinate-picker.test.tsx
│   │   ├── kanban-board.test.tsx
│   │   ├── image-uploader.test.tsx
│   │   └── data-table.test.tsx
│   ├── stores/
│   │   ├── auth-store.test.ts
│   │   ├── ui-store.test.ts
│   │   └── notification-store.test.ts
│   ├── services/
│   │   ├── master-report-service.test.ts
│   │   ├── ticket-service.test.ts
│   │   └── dashboard-service.test.ts
│   └── hooks/
│       ├── use-permission.test.ts
│       └── use-media-query.test.ts
└── integration/
    ├── auth-flow.test.tsx
    ├── report-creation-flow.test.tsx
    ├── ticket-workflow.test.tsx
    └── progress-upload-flow.test.tsx
```

### Property Test Examples

```typescript
// Property 4: GPS Validation - Haversine distance
import { fc } from "fast-check";
import { validateGPS, calculateDistance } from "@/lib/geo";

describe("Feature: bnpb-disaster-reporting-frontend, Property 4: GPS validation correctly computes Haversine distance", () => {
  it("should return true when distance is within radius", () => {
    fc.assert(
      fc.property(
        fc.record({
          lat1: fc.double({ min: -90, max: 90, noNaN: true }),
          lon1: fc.double({ min: -180, max: 180, noNaN: true }),
          lat2: fc.double({ min: -90, max: 90, noNaN: true }),
          lon2: fc.double({ min: -180, max: 180, noNaN: true }),
          radius: fc.double({ min: 1, max: 100000, noNaN: true }),
        }),
        ({ lat1, lon1, lat2, lon2, radius }) => {
          const coord1 = { latitude: lat1, longitude: lon1 };
          const coord2 = { latitude: lat2, longitude: lon2 };
          const distance = calculateDistance(coord1, coord2);
          const result = validateGPS(coord1, coord2, radius);
          return result === distance <= radius;
        },
      ),
      { numRuns: 100 },
    );
  });
});
```

### Unit Test Focus Areas

- **Component rendering**: Verify correct elements render for each role/state
- **Form interactions**: Blur validation, submission, error display
- **Store actions**: Login/logout, permission checks, state updates
- **Service layer**: Mock service CRUD operations, data consistency
- **Hook behavior**: Permission checks, media queries, geolocation

### Integration Test Focus Areas

- **Auth flow**: Login → protected route access → logout → redirect
- **Report creation**: Form fill → validation → submission → localStorage persistence
- **Ticket workflow**: Create → assign → status transitions → completion
- **Progress upload**: Photo capture → GPS validation → submission

### Test Dependencies

```json
{
  "devDependencies": {
    "vitest": "^1.x",
    "@testing-library/react": "^14.x",
    "@testing-library/jest-dom": "^6.x",
    "@testing-library/user-event": "^14.x",
    "fast-check": "^3.x",
    "jsdom": "^24.x"
  }
}
```
