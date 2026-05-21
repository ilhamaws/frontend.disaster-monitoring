# Requirements Document

## Introduction

This document defines the requirements for the BNPB Disaster Progress Reporting Frontend Web Application. The system is a dashboard-oriented web application used by BNPB (Badan Nasional Penanggulangan Bencana / National Disaster Management Authority of Indonesia) to manage disaster response operations, track progress of field work, and provide national-level disaster monitoring dashboards.

The application is frontend-only, using mock data and localStorage for all data persistence. It must be production-ready in terms of UI quality, responsiveness, and user experience. The system supports four user roles: Superadmin, Admin, Mandor (Supervisor), and Field Officer, each with distinct access levels and workflows.

## Glossary

- **Application**: The BNPB Disaster Progress Reporting Frontend Web Application
- **Superadmin**: A user role with full system access including user management and role assignment
- **Admin**: A user role that monitors reports, dashboards, and can reopen reports
- **Mandor**: A supervisor user role that verifies reports, creates/assigns tickets, approves progress, and closes master reports
- **Field_Officer**: A user role that creates reports, uploads ticket progress with photos, and updates ticket status
- **Master_Report**: A top-level entity representing a disaster case (e.g., "Collapsed Bridge in Village A") containing multiple tickets
- **Ticket**: A task or job within a Master_Report (e.g., Survey, Foundation, Asphalt work)
- **Ticket_Progress**: A progress update entry for a Ticket, including percentage, notes, photos, and GPS coordinates
- **Dashboard_Nasional**: The national-level dashboard showing aggregate disaster statistics and an Indonesia heatmap
- **Province_Dashboard**: A province-level dashboard showing disaster details for a specific province
- **Kanban_Board**: A drag-and-drop board displaying Tickets organized by status columns
- **Heatmap**: A map visualization of Indonesia showing disaster density per province using color intensity
- **Audit_Log**: A chronological record of all significant user actions in the system
- **Mock_Service**: A simulated data service using localStorage and mock JSON data instead of a real backend API
- **Auth_Store**: The Zustand store managing authentication state and mock JWT tokens
- **Coordinate_Picker**: A Leaflet.js map component allowing users to select geographic coordinates
- **GPS_Validation**: A mock validation that checks if uploaded progress coordinates are within the Master_Report operation radius
- **Operation_Radius**: The geographic radius around a Master_Report's coordinates defining the valid work area
- **BNPB**: Badan Nasional Penanggulangan Bencana (National Disaster Management Authority of Indonesia)

## Requirements

### Requirement 1: Mock Authentication System

**User Story:** As a user, I want to log in with role selection so that I can access the application with appropriate permissions for my role.

#### Acceptance Criteria

1. THE Application SHALL display a login page with email and password input fields and a role selection dropdown
2. WHEN a user submits valid mock credentials, THE Auth_Store SHALL store the authentication token and user profile in localStorage
3. WHEN a user selects "Remember Me", THE Auth_Store SHALL persist the session across browser restarts using localStorage
4. WHEN an unauthenticated user attempts to access a protected route, THE Application SHALL redirect the user to the login page
5. WHEN a user clicks logout, THE Auth_Store SHALL clear all session data from localStorage and redirect to the login page
6. THE Application SHALL support four selectable roles: Superadmin, Admin, Mandor, and Field_Officer
7. IF invalid credentials are submitted, THEN THE Application SHALL display an inline error message indicating authentication failure

---

### Requirement 2: Role-Based Access Control

**User Story:** As a system administrator, I want role-based access control with custom permissions so that each user only sees pages and actions relevant to their role, with fine-grained control over specific features.

#### Acceptance Criteria

1. WHILE a user is authenticated as Superadmin, THE Application SHALL grant access to all pages including User Management
2. WHILE a user is authenticated as Admin, THE Application SHALL grant access to dashboards, report lists, report details, and Audit_Log pages
3. WHILE a user is authenticated as Mandor, THE Application SHALL grant access to dashboards, report management, ticket creation, ticket assignment, and ticket approval pages
4. WHILE a user is authenticated as Field_Officer, THE Application SHALL grant access to report creation, ticket progress upload, and ticket status update pages
5. WHEN a user attempts to access a page outside their role permissions, THE Application SHALL display an unauthorized access message and redirect to the user's default page
6. THE Application SHALL render navigation menus showing only items accessible to the current user's role
7. THE Application SHALL support custom granular permissions (e.g., canSeeBudget, canExportData, canManageAllProvinces) that can be assigned per user independently of their role
8. THE Application SHALL resolve effective permissions by merging default role permissions with user-specific custom permissions
9. THE Application SHALL provide a PermissionGate component that conditionally renders UI elements based on both role AND/OR custom permissions
10. THE Application SHALL provide a usePermission hook that checks if the current user has a specific custom permission

---

### Requirement 3: Application Layout and Navigation

**User Story:** As a user, I want a responsive layout so that I can use the application effectively on both desktop and mobile devices.

#### Acceptance Criteria

1. WHILE the viewport width is 1024 pixels or greater, THE Application SHALL display a collapsible sidebar navigation on the left side
2. WHILE the viewport width is less than 1024 pixels, THE Application SHALL display a bottom navigation bar for Field_Officer role
3. WHILE the viewport width is less than 1024 pixels, THE Application SHALL display a hamburger menu with slide-out drawer for Admin, Mandor, and Superadmin roles
4. THE Application SHALL use a consistent header with user profile, notifications icon, and logout action across all authenticated pages
5. THE Application SHALL support a dark mode architecture with CSS custom properties for theme switching
6. THE Application SHALL use Shadcn UI components with TailwindCSS for consistent styling across all pages

---

### Requirement 4: Dashboard Nasional

**User Story:** As an Admin or Mandor, I want a national dashboard so that I can monitor disaster response operations across all provinces at a glance.

#### Acceptance Criteria

1. THE Dashboard_Nasional SHALL display summary widgets showing: total active disasters, total active tickets, total completed tickets, and total ongoing budget
2. THE Dashboard_Nasional SHALL display an interactive Indonesia Heatmap using Leaflet.js with province boundaries colored by disaster density
3. WHEN a user hovers over a province on the Heatmap, THE Dashboard_Nasional SHALL display a tooltip with the province name and disaster count
4. WHEN a user clicks a province on the Heatmap, THE Application SHALL navigate to the Province_Dashboard for that province
5. THE Dashboard_Nasional SHALL display a province statistics table showing disaster counts, ticket counts, and completion rates per province
6. THE Dashboard_Nasional SHALL display a disaster category statistics chart using Recharts showing distribution by disaster type
7. THE Dashboard_Nasional SHALL display a recent activities feed showing the latest 10 system actions
8. THE Dashboard_Nasional SHALL load all data from Mock_Service using TanStack Query with appropriate loading and error states

---

### Requirement 5: Province Detail Dashboard

**User Story:** As an Admin or Mandor, I want a province-level dashboard so that I can monitor disaster operations within a specific province.

#### Acceptance Criteria

1. THE Province_Dashboard SHALL display province-level statistics including: total disasters, active tickets, completed tickets, and budget allocation
2. THE Province_Dashboard SHALL display a Leaflet.js map showing disaster point markers within the province boundaries
3. WHEN a user clicks a disaster point marker on the map, THE Province_Dashboard SHALL display a popup with the Master_Report title, status, and a link to the detail page
4. THE Province_Dashboard SHALL display a filterable table of Master_Reports within the province
5. THE Province_Dashboard SHALL provide filter controls for: disaster type, status, priority, and date range
6. THE Province_Dashboard SHALL display summary charts showing disaster distribution by type and status using Recharts

---

### Requirement 6: Master Report List

**User Story:** As a user with report access, I want a searchable list of master reports so that I can find and manage disaster cases efficiently.

#### Acceptance Criteria

1. THE Application SHALL display Master_Reports in a paginated table using TanStack Table with sortable columns
2. THE Application SHALL provide a search input that filters Master_Reports by title, province, or city
3. THE Application SHALL provide filter controls for: province, city, disaster type, status, priority, and date range
4. THE Application SHALL display status badges with distinct colors for each Master_Report status: Draft, Pending Verification, Active, Completed, Closed, and Reopened
5. THE Application SHALL display disaster type badges with distinct icons for each disaster category
6. THE Application SHALL provide a toggle between map view and list view for Master_Reports
7. WHEN map view is active, THE Application SHALL display Master_Report locations as markers on a Leaflet.js map
8. THE Application SHALL display 10 Master_Reports per page with pagination controls
9. WHEN a user clicks a Master_Report row or marker, THE Application SHALL navigate to the Master Report Detail page

---

### Requirement 7: Create Master Report

**User Story:** As a Field Officer or Mandor, I want to create a master report so that I can register a new disaster case in the system.

#### Acceptance Criteria

1. THE Application SHALL display a creation form with fields: title, disaster type, province, city, district, village (optional), address, map coordinates, operation radius, main image, supporting images, and description
2. THE Application SHALL validate the form using React Hook Form with Zod schema requiring: title (minimum 10 characters), disaster type, province, city, district, address, coordinates, and operation radius
3. THE Application SHALL provide a Coordinate_Picker using Leaflet.js allowing the user to select latitude and longitude by clicking on the map
4. WHEN coordinates are selected on the map, THE Application SHALL display the selected latitude and longitude values and a preview marker
5. THE Application SHALL support drag-and-drop image upload using dnd-kit for main image and supporting images
6. THE Application SHALL display image previews with remove capability after upload
7. THE Application SHALL validate that each uploaded image is no larger than 2 megabytes
8. THE Application SHALL validate that no more than 5 supporting images are uploaded
9. IF image validation fails, THEN THE Application SHALL display a specific error message indicating the constraint violated
10. WHEN the form is submitted with valid data, THE Application SHALL save the Master_Report to localStorage via Mock_Service with status "Draft"
11. THE Application SHALL provide cascading dropdown selects for province, city, district, and village using static JSON data sourced from emsifa/api-wilayah-indonesia (Kemendagri data), with dynamic imports to load region data on demand

---

### Requirement 8: Master Report Detail

**User Story:** As a user with report access, I want to view master report details so that I can understand the full context of a disaster case and manage its tickets.

#### Acceptance Criteria

1. THE Application SHALL display Master_Report information including: title, disaster type, location details, status, creation date, and creator
2. THE Application SHALL display the Master_Report location on a Leaflet.js map with the operation radius visualized as a circle overlay
3. THE Application SHALL display a timeline showing all status changes of the Master_Report with timestamps and actors
4. THE Application SHALL display a Kanban_Board showing all Tickets grouped by status columns: To Do, In Progress, On Review, Revision, and Done
5. WHEN a user drags a Ticket card on the Kanban_Board using dnd-kit, THE Application SHALL update the Ticket status according to the target column
6. WHILE the user role is Mandor, THE Application SHALL display action buttons for: verify report, create ticket, assign ticket, request revision, and close report
7. WHILE the user role is Admin, THE Application SHALL display a reopen button for Closed Master_Reports
8. THE Application SHALL display an attachments section showing all uploaded images with lightbox preview
9. THE Application SHALL display an audit activity section showing recent actions on the Master_Report
10. THE Application SHALL display progress statistics showing ticket completion percentage and counts per status

---

### Requirement 9: Master Report Status Transitions

**User Story:** As a Mandor or Admin, I want to manage master report status so that I can track the lifecycle of disaster response operations.

#### Acceptance Criteria

1. WHEN a Mandor clicks "Verify" on a Draft Master_Report, THE Application SHALL transition the status to "Pending Verification"
2. WHEN a Mandor approves a Pending Verification Master_Report, THE Application SHALL transition the status to "Active"
3. WHEN all Tickets within a Master_Report reach "Done" status, THE Application SHALL allow the Mandor to transition the Master_Report to "Completed"
4. WHEN a Mandor clicks "Close" on a Completed Master_Report, THE Application SHALL transition the status to "Closed"
5. WHEN an Admin clicks "Reopen" on a Closed Master_Report, THE Application SHALL transition the status to "Reopened"
6. THE Application SHALL record each status transition in the Audit_Log with timestamp, actor, and previous status
7. IF a user attempts an invalid status transition, THEN THE Application SHALL display an error message indicating the allowed transitions

---

### Requirement 10: Ticket Management

**User Story:** As a Mandor, I want to create and assign tickets so that I can break down disaster response work into manageable tasks.

#### Acceptance Criteria

1. WHEN a Mandor clicks "Create Ticket" on an Active Master_Report, THE Application SHALL display a ticket creation form with fields: title, description, assignee (Field_Officer), priority, estimated cost (optional), and due date
2. THE Application SHALL validate the ticket form using Zod requiring: title (minimum 5 characters), description, assignee, and priority
3. WHEN a valid ticket form is submitted, THE Application SHALL save the Ticket to localStorage via Mock_Service with status "To Do"
4. THE Application SHALL display the assignee dropdown populated with Field_Officer users from Mock_Service
5. WHEN a Mandor changes a Ticket assignee, THE Application SHALL update the assignment and record the change in Audit_Log
6. THE Application SHALL display Ticket priority with visual indicators: Low (blue), Medium (yellow), High (orange), Critical (red)

---

### Requirement 11: Ticket Detail

**User Story:** As a user with ticket access, I want to view ticket details so that I can track progress and manage the task lifecycle.

#### Acceptance Criteria

1. THE Application SHALL display Ticket information including: title, description, assignee, status, priority, progress percentage, estimated cost, due date, and parent Master_Report link
2. THE Application SHALL display a progress history showing all Ticket_Progress entries in reverse chronological order
3. THE Application SHALL display each Ticket_Progress entry with: percentage, notes, photos (thumbnail grid), timestamp, and submitter
4. WHEN a photo thumbnail is clicked, THE Application SHALL display the full-size image in a lightbox overlay
5. THE Application SHALL display an activity timeline showing all status changes and assignments
6. WHILE the user role is Field_Officer and the Ticket is assigned to the current user, THE Application SHALL display an "Upload Progress" button
7. WHILE the user role is Mandor, THE Application SHALL display action buttons for: approve (move to Done), request revision, and reassign

---

### Requirement 12: Ticket Status Transitions

**User Story:** As a Field Officer or Mandor, I want to update ticket status so that I can track task progress through the workflow.

#### Acceptance Criteria

1. WHEN a Field_Officer starts work on a "To Do" Ticket, THE Application SHALL transition the status to "In Progress"
2. WHEN a Field_Officer submits a Ticket for review, THE Application SHALL transition the status to "On Review"
3. WHEN a Mandor approves an "On Review" Ticket, THE Application SHALL transition the status to "Done"
4. WHEN a Mandor requests revision on an "On Review" Ticket, THE Application SHALL transition the status to "Revision"
5. WHEN a Field_Officer resubmits a "Revision" Ticket, THE Application SHALL transition the status to "On Review"
6. THE Application SHALL only allow status transitions that follow the defined workflow: To Do → In Progress → On Review → Done, with Revision as a loop from On Review
7. THE Application SHALL record each status transition in the Audit_Log with timestamp and actor

---

### Requirement 13: Upload Ticket Progress

**User Story:** As a Field Officer, I want to upload ticket progress from my mobile device so that I can report field work status quickly with photos and location.

#### Acceptance Criteria

1. THE Application SHALL display a mobile-optimized progress upload form with fields: progress percentage (slider), notes (text area), photos (camera/gallery), and GPS coordinates
2. THE Application SHALL provide a progress percentage slider with 5% increments from 0 to 100
3. THE Application SHALL support photo capture from device camera and selection from device gallery
4. THE Application SHALL validate that at least one photo is uploaded with each progress update
5. THE Application SHALL validate that no more than 5 photos are uploaded per progress entry
6. THE Application SHALL validate that each photo is no larger than 2 megabytes
7. THE Application SHALL simulate GPS coordinate capture and display the captured location on a mini map
8. THE Application SHALL perform GPS_Validation by comparing the captured coordinates against the Master_Report Operation_Radius
9. IF GPS_Validation fails, THEN THE Application SHALL display a warning indicating the user is outside the operation area but still allow submission
10. WHEN the progress form is submitted with valid data, THE Application SHALL save the Ticket_Progress to localStorage via Mock_Service
11. THE Application SHALL be optimized for one-handed mobile usage with large touch targets (minimum 44x44 pixels) and minimal text input

---

### Requirement 14: User Management

**User Story:** As a Superadmin, I want to manage users so that I can control who has access to the system and their roles.

#### Acceptance Criteria

1. THE Application SHALL display a user list table with columns: name, email, role, status, and creation date
2. THE Application SHALL provide a "Create User" form with fields: name, email, password, role selection, and status toggle
3. THE Application SHALL validate the user form using Zod requiring: name (minimum 3 characters), valid email format, password (minimum 8 characters), and role
4. WHEN a Superadmin edits a user, THE Application SHALL display a pre-filled edit form allowing changes to name, email, role, and status
5. THE Application SHALL provide a status toggle to activate or deactivate users
6. THE Application SHALL provide search and filter capabilities on the user list by name, email, and role
7. WHEN user data is modified, THE Application SHALL save changes to localStorage via Mock_Service and record the action in Audit_Log

---

### Requirement 15: Audit Log

**User Story:** As an Admin or Superadmin, I want to view the audit log so that I can track all significant actions performed in the system.

#### Acceptance Criteria

1. THE Application SHALL display Audit_Log entries in a paginated timeline table with columns: timestamp, user, action, entity type, entity name, and details
2. THE Application SHALL display action type badges with distinct colors for: create, update, delete, approval, status change, and login actions
3. THE Application SHALL provide filter controls for: entity type (Master_Report, Ticket, User), user, action type, and date range
4. THE Application SHALL display 20 Audit_Log entries per page with pagination controls
5. WHEN a user clicks an Audit_Log entry, THE Application SHALL expand the row to show the full action payload details
6. THE Application SHALL load Audit_Log data from Mock_Service using TanStack Query with loading states

---

### Requirement 16: Mock Data and Services

**User Story:** As a developer, I want comprehensive mock data and services so that the frontend application functions realistically without a backend.

#### Acceptance Criteria

1. THE Mock_Service SHALL provide realistic mock data for: 5 users (one per role plus an extra Field_Officer), 15 Master_Reports across multiple provinces, 45 Tickets distributed across Master_Reports, 90 Ticket_Progress entries, and 200 Audit_Log entries
2. THE Mock_Service SHALL simulate asynchronous data fetching with configurable delay (200-500 milliseconds) using TanStack Query
3. THE Mock_Service SHALL persist all data mutations (create, update, delete) to localStorage
4. THE Mock_Service SHALL provide mock dashboard statistics that are consistent with the mock Master_Report and Ticket data
5. THE Mock_Service SHALL provide mock geographic data for the Indonesia Heatmap including province boundaries and disaster coordinates
6. THE Mock_Service SHALL simulate authentication with predefined user credentials and return mock JWT tokens stored in localStorage
7. THE Application SHALL initialize localStorage with seed mock data on first load if no existing data is found

---

### Requirement 17: Responsive Design and Mobile Optimization

**User Story:** As a Field Officer, I want the application to work well on my mobile device so that I can report from the field efficiently.

#### Acceptance Criteria

1. THE Application SHALL render all pages correctly on viewports from 320 pixels to 2560 pixels wide
2. THE Application SHALL use touch-friendly interactive elements with minimum touch target size of 44x44 pixels on mobile viewports
3. WHILE the viewport is mobile-sized (less than 768 pixels), THE Application SHALL stack form fields vertically and use full-width inputs
4. WHILE the viewport is mobile-sized, THE Application SHALL collapse data tables into card-based layouts for Master_Report and Ticket lists
5. THE Application SHALL lazy-load map components and chart components to optimize initial page load on mobile networks
6. THE Application SHALL use responsive image loading with appropriate sizes for mobile and desktop viewports
7. THE Application SHALL maintain a Lighthouse performance score of 80 or above on mobile simulation

---

### Requirement 18: State Management

**User Story:** As a developer, I want centralized state management so that application state is predictable and shared efficiently across components.

#### Acceptance Criteria

1. THE Application SHALL use Zustand stores for: authentication state, UI state (sidebar, theme, modals), and notification state
2. THE Application SHALL use TanStack Query for all server-state (mock data fetching, caching, and mutations)
3. THE Auth_Store SHALL expose actions for: login, logout, getCurrentUser, and hasPermission
4. THE Application SHALL persist authentication state and user preferences to localStorage using Zustand persist middleware
5. WHEN data is mutated via TanStack Query, THE Application SHALL invalidate related queries to ensure UI consistency

---

### Requirement 19: Form Validation and Error Handling

**User Story:** As a user, I want clear form validation feedback so that I can correct errors before submission.

#### Acceptance Criteria

1. THE Application SHALL validate all forms using React Hook Form with Zod schemas
2. THE Application SHALL display inline validation errors below each invalid field immediately after the field loses focus
3. THE Application SHALL display a form-level error summary at the top of the form when submission fails validation
4. THE Application SHALL disable the submit button while form submission is in progress
5. THE Application SHALL display success toast notifications after successful form submissions
6. IF an unexpected error occurs during form submission, THEN THE Application SHALL display a user-friendly error message with a retry option

---

### Requirement 20: Map Components

**User Story:** As a user, I want interactive map visualizations so that I can understand disaster locations geographically.

#### Acceptance Criteria

1. THE Application SHALL use Leaflet.js with OpenStreetMap tiles for all map components
2. THE Coordinate_Picker SHALL allow users to click on the map to set coordinates and display a draggable marker at the selected position
3. THE Application SHALL display Master_Report locations as clustered markers on list and dashboard maps when markers overlap
4. THE Application SHALL display the Operation_Radius as a semi-transparent circle overlay on Master_Report detail maps
5. THE Heatmap SHALL use choropleth coloring on province polygons based on disaster count intensity
6. THE Application SHALL handle map component loading gracefully with skeleton placeholders while tiles load

---

### Requirement 21: Notifications and Feedback

**User Story:** As a user, I want system notifications so that I am informed of important events and action results.

#### Acceptance Criteria

1. THE Application SHALL display a notification bell icon in the header showing unread notification count
2. WHEN the notification bell is clicked, THE Application SHALL display a dropdown panel with recent notifications
3. THE Application SHALL generate mock notifications for: new ticket assignments, status changes, revision requests, and report verifications
4. THE Application SHALL display toast notifications for action confirmations (success, error, warning) using Shadcn UI toast component
5. THE Application SHALL persist notification read/unread state in localStorage

---

### Requirement 22: Project Structure and Code Organization

**User Story:** As a developer, I want a well-organized project structure so that the codebase is maintainable and scalable.

#### Acceptance Criteria

1. THE Application SHALL use Next.js App Router with the following top-level directory structure: app/, components/, features/, stores/, services/, mocks/, hooks/, lib/, types/, and constants/
2. THE Application SHALL organize components into subdirectories: ui/ (Shadcn primitives), dashboard/, maps/, forms/, and shared/
3. THE Application SHALL organize feature modules into subdirectories: auth/, master-reports/, tickets/, dashboard/, audit-log/, and users/
4. THE Application SHALL define TypeScript interfaces for all data models in the types/ directory
5. THE Application SHALL export reusable hooks from the hooks/ directory for common patterns: useAuth, usePermission, useMediaQuery, and useGeolocation
6. THE Application SHALL use path aliases configured in tsconfig.json for clean imports (e.g., @/components, @/features, @/types)
