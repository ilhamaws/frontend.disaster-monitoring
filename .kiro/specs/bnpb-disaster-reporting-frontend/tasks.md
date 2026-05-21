# Implementation Plan: BNPB Disaster Reporting Frontend

## Overview

This implementation plan breaks down the BNPB Disaster Progress Reporting Frontend into incremental coding tasks. The approach starts with project scaffolding and core infrastructure (types, stores, services), then builds feature modules progressively — auth, dashboards, reports, tickets, and supporting features. Each task builds on previous work, ensuring no orphaned code.

**Tech Stack:** Next.js App Router, TypeScript, TailwindCSS, Shadcn UI, Zustand, TanStack Query, React Hook Form, Zod, Leaflet.js, dnd-kit, Recharts, Lucide React, TanStack Table, fast-check, Vitest

## Tasks

- [x] 1. Project setup and core infrastructure
  - [x] 1.1 Initialize Next.js project with TypeScript, TailwindCSS, and path aliases
    - Run `pnpm create next-app` with App Router and TypeScript
    - Configure `tsconfig.json` path aliases (`@/components`, `@/features`, `@/types`, etc.)
    - Install core dependencies with pnpm: tailwindcss, shadcn/ui, zustand, @tanstack/react-query, react-hook-form, zod, lucide-react
    - Install dev dependencies with pnpm: vitest, @testing-library/react, @testing-library/jest-dom, fast-check, jsdom
    - Set up Vitest config with jsdom environment
    - Create directory structure: `app/`, `components/ui/`, `features/`, `stores/`, `services/`, `mocks/`, `hooks/`, `lib/`, `types/`, `constants/`, `data/`
    - Use pnpm as the package manager throughout the project
    - _Requirements: 22.1, 22.2, 22.3, 22.6_

  - [x] 1.2 Define all TypeScript interfaces and type definitions
    - Create `types/index.ts` with all core entity types: User, MasterReport, Ticket, TicketProgress, AuditLogEntry, Notification
    - Create `types/enums.ts` with UserRole, MasterReportStatus, TicketStatus, TicketPriority, DisasterType, AuditAction
    - Create `types/permissions.ts` with Permission type, DEFAULT_ROLE_PERMISSIONS map
    - Create `types/dashboard.ts` with ProvinceStats, DashboardSummary, DisasterCategoryStats
    - Create `types/forms.ts` with CreateMasterReportInput, CreateTicketInput, UploadProgressInput, CreateUserInput
    - Create `types/regions.ts` with Province, Regency, District, Village interfaces
    - Create `types/common.ts` with Coordinates, PaginatedResult, FilterConfig, ReportFilters
    - _Requirements: 22.4_

  - [x] 1.3 Create constants and configuration files
    - Create `constants/status-transitions.ts` with REPORT_TRANSITIONS and TICKET_TRANSITIONS maps
    - Create `constants/role-permissions.ts` with REPORT_TRANSITION_ROLES and TICKET_TRANSITION_ROLES maps
    - Create `constants/routes.ts` with route path constants and route access matrix
    - Create `constants/ui.ts` with status colors, priority colors, disaster type icons
    - _Requirements: 9.7, 12.6, 2.1-2.4_

  - [ ]\* 1.4 Write property test for status transition rules (Property 2 & 3)
    - **Property 2: Master report status transitions follow defined rules**
    - **Property 3: Ticket status transitions follow defined rules**
    - Create `__tests__/properties/report-transitions.property.test.ts`
    - Create `__tests__/properties/ticket-transitions.property.test.ts`
    - Use fast-check to generate random status + target status combinations and verify against transition maps
    - **Validates: Requirements 9.1-9.5, 9.7, 12.1-12.6**

- [x] 2. Authentication and permission system
  - [x] 2.1 Implement Zustand auth store with permission resolution
    - Create `stores/auth-store.ts` with Zustand + persist middleware
    - Implement state: user, token, isAuthenticated
    - Implement actions: login, logout, getCurrentUser
    - Implement `getEffectivePermissions()` merging role defaults + custom permissions
    - Implement `hasPermission(permission)`, `hasAllPermissions(permissions)`, `hasAnyPermission(permissions)`
    - Persist auth state to localStorage
    - _Requirements: 1.2, 1.3, 1.5, 2.7, 2.8, 18.1, 18.3, 18.4_

  - [ ]\* 2.2 Write property test for permission resolution (Property 11)
    - **Property 11: Custom permission resolution is additive and deterministic**
    - Create `__tests__/properties/permission-resolution.property.test.ts`
    - Generate random users with roles and custom permissions, verify effective set = union of defaults + custom
    - **Validates: Requirements 2.7, 2.8, 2.9, 2.10**

  - [x] 2.3 Implement usePermission hook and PermissionGate component
    - Create `hooks/usePermission.ts` with `usePermission(permission)` and `usePermissions(permissions, mode)`
    - Create `components/shared/PermissionGate.tsx` accepting `roles?`, `permissions?`, `children`, `fallback?`
    - PermissionGate renders children only when role AND/OR permission checks pass
    - _Requirements: 2.9, 2.10_

  - [x] 2.4 Implement login page and auth flow
    - Create `app/(auth)/login/page.tsx` with login form
    - Create `features/auth/components/LoginForm.tsx` with email, password, role dropdown, remember me checkbox
    - Implement Zod validation schema for login form
    - Implement mock authentication logic (predefined credentials per role)
    - Display inline error on invalid credentials
    - On success, store token + user in auth store and redirect to appropriate default page
    - _Requirements: 1.1, 1.2, 1.3, 1.6, 1.7_

  - [x] 2.5 Implement route protection middleware and guards
    - Create `components/shared/AuthGuard.tsx` that checks authentication and redirects to login
    - Create `components/shared/RoleGuard.tsx` that checks role access per route access matrix
    - Implement redirect to user's default page on unauthorized access with toast warning
    - Wire guards into `app/(dashboard)/layout.tsx`
    - _Requirements: 1.4, 2.5_

  - [ ]\* 2.6 Write property test for route access (Property 1)
    - **Property 1: Route access matches permission matrix**
    - Create `__tests__/properties/route-access.property.test.ts`
    - Generate random role + route combinations and verify access matches the defined matrix
    - **Validates: Requirements 1.4, 2.1-2.6**

- [ ] 3. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Layout, navigation, and UI infrastructure
  - [x] 4.1 Implement root layout with providers
    - Create `app/layout.tsx` with ThemeProvider, QueryClientProvider, Toaster
    - Configure TanStack Query client with retry, staleTime, and global error handler
    - Set up CSS custom properties for dark mode architecture
    - _Requirements: 3.5, 3.6, 18.2_

  - [x] 4.2 Implement dashboard layout with responsive navigation
    - Create `app/(dashboard)/layout.tsx` with DashboardLayout component
    - Create `components/dashboard/Sidebar.tsx` — collapsible sidebar for desktop (≥1024px)
    - Create `components/dashboard/Header.tsx` — user profile, notification bell, logout
    - Create `components/dashboard/MobileBottomNav.tsx` — bottom nav for Field Officer on mobile (<1024px)
    - Create `components/dashboard/MobileDrawer.tsx` — hamburger + slide-out drawer for Admin/Mandor/Superadmin on mobile
    - Navigation items filtered by current user role using PermissionGate
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 2.6_

  - [x] 4.3 Implement Zustand UI store and notification store
    - Create `stores/ui-store.ts` with sidebar collapsed state, theme (light/dark), active modals
    - Create `stores/notification-store.ts` with notifications array, unreadCount, markAsRead, addNotification
    - Persist UI preferences and notification read state to localStorage
    - _Requirements: 18.1, 18.4, 21.5_

  - [x] 4.4 Implement shared UI components
    - Create `components/shared/StatusBadge.tsx` for report and ticket status display with distinct colors
    - Create `components/shared/LoadingSkeleton.tsx` with variants: card, table, map
    - Create `components/shared/FilterPanel.tsx` composable filter controls
    - Create `components/shared/ConfirmDialog.tsx` for destructive actions
    - Create `hooks/useMediaQuery.ts` for responsive breakpoint detection
    - _Requirements: 6.4, 17.5, 3.6_

- [x] 5. Mock services and data layer
  - [x] 5.1 Implement mock data seed and localStorage initialization
    - Create `mocks/seed-data.ts` with realistic mock data: 5 users, 15 Master Reports, 45 Tickets, 90 Ticket Progress entries, 200 Audit Log entries
    - Create `mocks/users.ts` with predefined credentials for each role
    - Implement `lib/storage.ts` utility for typed localStorage access
    - Create `services/init-service.ts` that seeds localStorage on first load if no data exists
    - Ensure dashboard statistics are consistent with mock report/ticket data
    - _Requirements: 16.1, 16.4, 16.6, 16.7_

  - [x] 5.2 Implement core mock services
    - Create `services/auth-service.ts` — mock login with predefined credentials, return mock JWT
    - Create `services/master-report-service.ts` — CRUD with filters, pagination, sorting, province queries
    - Create `services/ticket-service.ts` — CRUD by master report, status updates, assignee updates
    - Create `services/ticket-progress-service.ts` — create progress, get by ticket, GPS validation
    - Create `services/dashboard-service.ts` — summary stats, province stats, disaster categories, recent activities, heatmap data
    - Create `services/user-service.ts` — CRUD users, search/filter
    - Create `services/audit-log-service.ts` — paginated list with filters, auto-create entries on mutations
    - All services simulate async delay (200-500ms) and persist to localStorage
    - _Requirements: 16.2, 16.3, 16.5, 16.6_

  - [x] 5.3 Implement GPS validation utility with Haversine formula
    - Create `lib/geo.ts` with `calculateDistance(coord1, coord2)` using Haversine formula
    - Implement `validateGPS(uploadCoords, reportCoords, operationRadius)` returning boolean
    - _Requirements: 13.8_

  - [ ]\* 5.4 Write property test for GPS validation (Property 4)
    - **Property 4: GPS validation correctly computes Haversine distance**
    - Create `__tests__/properties/gps-validation.property.test.ts`
    - Generate random coordinate pairs and radii, verify validateGPS returns true iff distance ≤ radius
    - **Validates: Requirements 13.8**

  - [x] 5.5 Implement Indonesian administrative region service
    - Create `data/regions/provinces.json` with 38 Indonesian provinces (from emsifa/api-wilayah-indonesia)
    - Create sample regency, district, and village JSON files for a few provinces (enough for mock data)
    - Create `services/region-service.ts` implementing RegionService interface with dynamic imports
    - Provinces loaded eagerly; regencies/districts/villages loaded on demand
    - _Requirements: 7.11_

  - [x] 5.6 Set up TanStack Query hooks for all services
    - Create `features/master-reports/hooks/use-reports.ts` — useReports, useReport, useCreateReport, useUpdateReportStatus
    - Create `features/tickets/hooks/use-tickets.ts` — useTickets, useTicket, useCreateTicket, useUpdateTicketStatus
    - Create `features/tickets/hooks/use-progress.ts` — useTicketProgress, useCreateProgress
    - Create `features/dashboard/hooks/use-dashboard.ts` — useDashboardSummary, useProvinceStats, useHeatmapData
    - Create `features/users/hooks/use-users.ts` — useUsers, useCreateUser, useUpdateUser
    - Create `features/audit-log/hooks/use-audit-log.ts` — useAuditLog
    - Implement query invalidation on mutations for UI consistency
    - _Requirements: 18.2, 18.5_

- [ ] 6. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 7. Dashboard Nasional and Province Dashboard
  - [x] 7.1 Implement Dashboard Nasional page
    - Create `app/(dashboard)/dashboard/page.tsx`
    - Create `features/dashboard/components/SummaryWidgets.tsx` — total active disasters, tickets, completed, budget
    - Create `features/dashboard/components/ProvinceTable.tsx` — province stats table with disaster counts, completion rates
    - Create `features/dashboard/components/DisasterChart.tsx` — Recharts bar/pie chart for disaster category distribution
    - Create `features/dashboard/components/RecentActivities.tsx` — latest 10 system actions feed
    - Wire all components with TanStack Query hooks, show loading skeletons and error states
    - _Requirements: 4.1, 4.5, 4.6, 4.7, 4.8_

  - [x] 7.2 Implement Indonesia Heatmap component
    - Install leaflet and react-leaflet dependencies
    - Create `components/maps/IndonesiaHeatmap.tsx` with lazy loading (dynamic import)
    - Implement choropleth coloring on province polygons based on disaster count intensity
    - Implement hover tooltip showing province name and disaster count
    - Implement click handler navigating to Province Dashboard
    - Use skeleton placeholder while map tiles load
    - _Requirements: 4.2, 4.3, 4.4, 20.1, 20.5, 20.6_

  - [ ]\* 7.3 Write property test for heatmap color intensity (Property 10)
    - **Property 10: Heatmap color intensity is monotonic with disaster count**
    - Create `__tests__/properties/heatmap-color.property.test.ts`
    - Generate random province stats, verify higher disaster count → higher or equal color intensity
    - **Validates: Requirements 20.5**

  - [x] 7.4 Implement Province Detail Dashboard
    - Create `app/(dashboard)/dashboard/province/[id]/page.tsx`
    - Create `features/dashboard/components/ProvinceStats.tsx` — province-level statistics widgets
    - Create `features/dashboard/components/ProvinceMap.tsx` — Leaflet map with disaster point markers and popups
    - Create `features/dashboard/components/ProvinceReportTable.tsx` — filterable table of Master Reports
    - Create `features/dashboard/components/ProvinceCharts.tsx` — disaster distribution by type and status
    - Implement filter controls: disaster type, status, priority, date range
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_

- [x] 8. Master Report list and creation
  - [x] 8.1 Implement DataTable component with TanStack Table
    - Create `components/shared/DataTable.tsx` — reusable table with sortable columns, pagination, search, row click
    - Implement responsive behavior: collapse to card layout on mobile (<768px)
    - Support configurable page size, search placeholder, loading state
    - _Requirements: 6.1, 6.8, 17.4_

  - [x] 8.2 Implement Master Report list page
    - Create `app/(dashboard)/reports/page.tsx`
    - Create `features/master-reports/components/ReportListFilters.tsx` — province, city, disaster type, status, priority, date range filters
    - Create `features/master-reports/components/ReportMapView.tsx` — Leaflet map with report markers (lazy loaded)
    - Implement search input filtering by title, province, or city
    - Implement toggle between map view and list view
    - Display status badges and disaster type badges with icons
    - Navigate to detail page on row/marker click
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 6.9_

  - [ ]\* 8.3 Write property test for report search (Property 5)
    - **Property 5: Report search returns only matching results**
    - Create `__tests__/properties/report-search.property.test.ts`
    - Generate random reports and search terms, verify all results match in title/province/city
    - **Validates: Requirements 6.2**

  - [x] 8.4 Implement CoordinatePicker map component
    - Create `components/maps/CoordinatePicker.tsx` with Leaflet (lazy loaded)
    - Allow click-to-set coordinates with draggable marker
    - Display selected latitude/longitude values
    - Support optional radius circle overlay and initial center
    - _Requirements: 7.3, 7.4, 20.2_

  - [x] 8.5 Implement ImageUploader component
    - Create `components/shared/ImageUploader.tsx` with dnd-kit drag-and-drop
    - Install dnd-kit dependencies
    - Support file selection and drag-and-drop upload
    - Display image previews with remove capability
    - Validate max file size (2MB) and max count (5 for supporting images)
    - Display specific error messages for constraint violations
    - Support camera capture option for mobile
    - _Requirements: 7.5, 7.6, 7.7, 7.8, 7.9_

  - [ ]\* 8.6 Write property test for image validation (Property 7)
    - **Property 7: Image upload validation enforces size and count constraints**
    - Create `__tests__/properties/image-validation.property.test.ts`
    - Generate random file collections with varying sizes/counts, verify validation accepts/rejects correctly
    - **Validates: Requirements 7.7, 7.8, 13.4, 13.5, 13.6**

  - [x] 8.7 Implement cascading region dropdown component
    - Create `components/forms/RegionSelect.tsx` — cascading dropdowns for province → city → district → village
    - Load provinces eagerly, load subsequent levels on selection via dynamic import
    - Integrate with React Hook Form
    - _Requirements: 7.11_

  - [x] 8.8 Implement Create Master Report page
    - Create `app/(dashboard)/reports/create/page.tsx`
    - Create `features/master-reports/components/CreateReportForm.tsx`
    - Implement Zod validation schema: title (min 10), disaster type, province, city, district, address, coordinates, operation radius
    - Wire CoordinatePicker, ImageUploader, RegionSelect into the form
    - On valid submission, save to localStorage via mock service with status "Draft"
    - Display inline validation errors and success toast
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 7.9, 7.10, 7.11, 19.1, 19.2, 19.3, 19.4, 19.5_

  - [ ]\* 8.9 Write property test for form validation schemas (Property 6)
    - **Property 6: Form validation schemas correctly accept and reject inputs**
    - Create `__tests__/properties/form-validation.property.test.ts`
    - Generate random form inputs, verify Zod schema accepts valid and rejects invalid inputs
    - **Validates: Requirements 7.2, 10.2**

- [ ] 9. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 10. Master Report detail and status management
  - [x] 10.1 Implement KanbanBoard component
    - Install dnd-kit dependencies (if not already)
    - Create `components/shared/KanbanBoard.tsx` with drag-and-drop columns
    - Implement columns: To Do, In Progress, On Review, Revision, Done
    - Ticket cards show title, assignee, priority badge, progress
    - On drag-drop, call onMove callback with ticket ID and new status
    - Support readonly mode
    - _Requirements: 8.4, 8.5_

  - [x] 10.2 Implement Master Report detail page
    - Create `app/(dashboard)/reports/[id]/page.tsx`
    - Create `features/master-reports/components/ReportInfo.tsx` — title, disaster type, location, status, dates, creator
    - Create `features/master-reports/components/ReportMap.tsx` — Leaflet map with operation radius circle overlay
    - Create `features/master-reports/components/StatusTimeline.tsx` — chronological status changes with timestamps/actors
    - Create `features/master-reports/components/AttachmentGallery.tsx` — image grid with lightbox preview
    - Create `features/master-reports/components/ReportAuditActivity.tsx` — recent actions on this report
    - Create `features/master-reports/components/ProgressStats.tsx` — ticket completion percentage and counts per status
    - Wire KanbanBoard with tickets for this report
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.8, 8.9, 8.10, 20.4_

  - [x] 10.3 Implement Master Report status transition actions
    - Create `features/master-reports/components/ReportActions.tsx`
    - Implement Mandor actions: verify, approve, close (with role checks)
    - Implement Admin action: reopen closed reports
    - Validate transitions against REPORT_TRANSITIONS map and role permissions
    - Display error message on invalid transition attempts
    - Record each transition in audit log
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 8.6, 8.7_

  - [ ]\* 10.4 Write property test for audit log generation (Property 8)
    - **Property 8: Status transitions generate audit log entries**
    - Create `__tests__/properties/audit-logging.property.test.ts`
    - Generate random transitions, verify audit entry is created with correct fields
    - **Validates: Requirements 9.6, 10.5, 12.7**

- [x] 11. Ticket management and workflow
  - [x] 11.1 Implement ticket creation form
    - Create `features/tickets/components/CreateTicketForm.tsx`
    - Fields: title, description, assignee (Field Officer dropdown), priority, estimated cost, due date
    - Implement Zod validation: title (min 5), description, assignee, priority required
    - Populate assignee dropdown with Field Officer users from mock service
    - On submit, save ticket with status "To Do" and record in audit log
    - Display within Master Report detail page (modal or inline)
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.6_

  - [x] 11.2 Implement Ticket detail page
    - Create `app/(dashboard)/tickets/[id]/page.tsx`
    - Create `features/tickets/components/TicketInfo.tsx` — title, description, assignee, status, priority, progress, cost, due date, parent report link
    - Create `features/tickets/components/ProgressHistory.tsx` — reverse chronological progress entries with photos, notes, percentage, GPS
    - Create `features/tickets/components/TicketActivityTimeline.tsx` — status changes and assignments
    - Implement photo thumbnail grid with lightbox overlay on click
    - Show "Upload Progress" button for assigned Field Officer
    - Show Mandor actions: approve, request revision, reassign
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7_

  - [x] 11.3 Implement ticket status transition logic
    - Create `features/tickets/components/TicketActions.tsx`
    - Implement Field Officer actions: start work (todo→in_progress), submit for review (in_progress→on_review), resubmit (revision→on_review)
    - Implement Mandor actions: approve (on_review→done), request revision (on_review→revision)
    - Validate against TICKET_TRANSITIONS map and role permissions
    - Record transitions in audit log
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 12.6, 12.7_

  - [x] 11.4 Implement ticket progress upload page (mobile-optimized)
    - Create `app/(dashboard)/tickets/[id]/progress/page.tsx`
    - Create `features/tickets/components/UploadProgressForm.tsx`
    - Implement progress percentage slider (5% increments, 0-100)
    - Implement photo capture (camera/gallery) with 1-5 photos, max 2MB each validation
    - Implement GPS coordinate capture simulation with mini map display
    - Perform GPS validation against master report operation radius
    - Display warning (non-blocking) if outside operation area
    - Optimize for one-handed mobile usage: large touch targets (44x44px min), minimal text input, vertical stacking
    - On submit, save TicketProgress to localStorage
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 13.6, 13.7, 13.8, 13.9, 13.10, 13.11, 17.2_

- [ ] 12. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 13. User management and audit log
  - [x] 13.1 Implement User Management page
    - Create `app/(dashboard)/users/page.tsx`
    - Create `features/users/components/UserList.tsx` — table with name, email, role, status, created date
    - Create `features/users/components/CreateUserForm.tsx` — name, email, password, role, permissions, status
    - Create `features/users/components/EditUserForm.tsx` — pre-filled edit form
    - Implement Zod validation: name (min 3), valid email, password (min 8), role required
    - Implement status toggle (activate/deactivate)
    - Implement search and filter by name, email, role
    - Implement permission editor for custom permissions (Superadmin only, guarded by canManagePermissions)
    - Save changes to localStorage and record in audit log
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5, 14.6, 14.7_

  - [x] 13.2 Implement Audit Log page
    - Create `app/(dashboard)/audit-log/page.tsx`
    - Create `features/audit-log/components/AuditLogTable.tsx` — paginated timeline table (20 per page)
    - Display columns: timestamp, user, action, entity type, entity name, details
    - Implement action type badges with distinct colors
    - Implement filter controls: entity type, user, action type, date range
    - Implement expandable rows showing full action payload
    - Wire with TanStack Query and loading states
    - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5, 15.6_

  - [ ]\* 13.3 Write property test for pagination (Property 9)
    - **Property 9: Pagination produces correct page boundaries**
    - Create `__tests__/properties/pagination.property.test.ts`
    - Generate random item counts and page sizes, verify page count = ceil(N/P), no duplicates/omissions
    - **Validates: Requirements 6.8**

- [ ] 14. Notifications and final polish
  - [x] 14.1 Implement notification system
    - Create `components/dashboard/NotificationBell.tsx` — bell icon with unread count badge
    - Create `components/dashboard/NotificationPanel.tsx` — dropdown panel with recent notifications
    - Generate mock notifications for: ticket assignments, status changes, revision requests, verifications
    - Implement toast notifications for action confirmations using Shadcn UI toast
    - Persist read/unread state in localStorage
    - _Requirements: 21.1, 21.2, 21.3, 21.4, 21.5_

  - [ ] 14.2 Implement responsive design refinements
    - Ensure all pages render correctly from 320px to 2560px
    - Verify touch targets are minimum 44x44px on mobile
    - Stack form fields vertically on mobile (<768px)
    - Implement lazy loading for map and chart components (dynamic imports with next/dynamic)
    - Implement responsive image loading
    - _Requirements: 17.1, 17.2, 17.3, 17.5, 17.6_

  - [x] 14.3 Implement error handling and loading states
    - Create `app/error.tsx` — global error boundary with reset action
    - Create `app/(dashboard)/error.tsx` — dashboard-level error boundary
    - Implement form-level error summaries on submission failure
    - Implement disabled submit buttons during form submission
    - Implement retry option on unexpected errors
    - Ensure all TanStack Query hooks display loading skeletons and error states
    - _Requirements: 19.1, 19.2, 19.3, 19.4, 19.5, 19.6_

- [x] 15. Integration wiring and final checkpoint
  - [x] 15.1 Wire all features together and verify navigation flows
    - Ensure all navigation links work correctly between pages
    - Verify role-based navigation filtering works for all 4 roles
    - Verify auth guard redirects work for unauthenticated users
    - Verify unauthorized access redirects with toast messages
    - Test dark mode toggle across all pages
    - Ensure mock data initialization works on fresh load
    - _Requirements: 1.4, 2.5, 2.6, 3.4, 3.5, 16.7_

  - [ ]\* 15.2 Write integration tests for key workflows
    - Create `__tests__/integration/auth-flow.test.tsx` — login → access → logout → redirect
    - Create `__tests__/integration/report-creation-flow.test.tsx` — form fill → validate → submit → persist
    - Create `__tests__/integration/ticket-workflow.test.tsx` — create → assign → transitions → done
    - Create `__tests__/integration/progress-upload-flow.test.tsx` — photo + GPS → validate → submit
    - _Requirements: 1.1-1.7, 7.1-7.11, 12.1-12.7, 13.1-13.11_

- [ ] 16. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at logical breakpoints
- Property tests validate universal correctness properties from the design document
- All code uses TypeScript with strict typing throughout
- Mock services simulate real API behavior for seamless future backend integration
- Indonesian region data uses static JSON with dynamic imports for performance
