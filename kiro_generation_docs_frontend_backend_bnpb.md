# FRONTEND_GENERATION_PROMPT.md

# BNPB Disaster Progress Reporting App — Frontend Generation Prompt

## Project Overview
Build a production-ready frontend web application for a disaster progress reporting system used by BNPB Indonesia.

The application is dashboard-oriented and optimized for:
- mobile usage for field officers
- desktop dashboard for admin/mandor
- responsive web app
- future PWA support

The frontend must use:
- Next.js App Router
- TypeScript
- TailwindCSS
- Shadcn UI
- Zustand
- TanStack Query
- React Hook Form
- Zod
- Leaflet.js

IMPORTANT:
This phase is frontend-only.
DO NOT integrate real backend API.
Use:
- mock JSON
- localStorage
- mock services

The UI must look production-ready and high fidelity.

---

# Application Concept

The application manages:

1. Master Reports (Epic)
2. Tickets (Tasks/Jobs)
3. Ticket Progress
4. Disaster Monitoring Dashboard
5. National Heatmap

Example:

Master Report:
"Collapsed Bridge in Village A"

Inside master report:
- Survey Ticket
- Foundation Ticket
- Asphalt Ticket

---

# User Roles

## Superadmin
- full access
- manage users
- manage roles
- view all data
- view audit log

## Admin
- monitor reports
- monitor dashboard
- reopen reports
- view audit log

## Mandor
- verify reports
- create tickets
- assign field officers
- approve tickets
- request revision
- close master reports

## Field Officer
- create reports
- upload ticket progress
- upload photos
- update ticket status until On Review

---

# Main Workflow

## Master Report Status
- Draft
- Pending Verification
- Active
- Completed
- Closed
- Reopened

## Ticket Status
- To Do
- In Progress
- On Review
- Revision
- Done

---

# Frontend Requirements

## General Requirements

- Mobile-first responsive design
- Production-ready UI
- Clean modern dashboard
- Fast navigation
- Reusable components
- Dark mode ready architecture
- Modular folder structure
- Mock auth system
- Sidebar dashboard layout
- Mobile bottom navigation for field officer

---

# Required Pages

## Public

### Login Page
Features:
- email/password
- role selection mock
- remember session localStorage

---

# Dashboard Pages

## Dashboard Nasional
Widgets:
- total active disasters
- total active tickets
- total completed tickets
- total ongoing budget
- province statistics
- disaster category statistics
- recent activities

Map:
- Indonesia heatmap
- clickable provinces
- hover interaction

---

## Province Detail Dashboard
Features:
- province statistics
- map detail
- disaster points
- filters
- master report table

---

## Master Report List
Features:
- searchable table
- filters
- status badge
- disaster type badge
- pagination
- map/list toggle

Filters:
- province
- city
- disaster type
- status
- priority
- date

---

## Create Master Report
Fields:
- title
- disaster type
- province
- city
- district
- village optional
- address
- map coordinate picker
- operation radius
- main image
- supporting images
- description

Features:
- drag & drop upload
- image preview
- image compression simulation
- coordinate preview
- Leaflet map picker

Validation:
- max 5 images
- max 2MB each

---

## Master Report Detail
Sections:
- report information
- map
- timeline
- tickets board
- attachments
- audit activity

Features:
- kanban style ticket board
- drag and drop ticket movement
- progress statistics

---

## Ticket Detail
Features:
- ticket information
- assignee
- progress history
- upload progress
- attachments
- status update
- activity timeline

---

## Upload Ticket Progress
Fields:
- progress percentage
- notes
- upload photos
- gps validation simulation
- status update

Features:
- mobile optimized
- camera upload support
- gallery upload support
- location validation mock

---

## User Management
Features:
- create user
- edit user
- role assignment
- status toggle

---

## Audit Log
Features:
- timeline table
- action badges
- filter by entity
- filter by user

---

# Design Requirements

## Style Direction

Use:
- modern government dashboard style
- clean spacing
- soft shadows
- rounded cards
- subtle colors
- strong readability

Avoid:
- overly playful UI
- excessive gradients
- excessive animations

---

# UI Libraries

Use:
- Shadcn UI
- Lucide React
- React Hook Form
- Zod
- TanStack Table
- dnd-kit
- Recharts
- Leaflet.js

---

# Suggested Frontend Structure

```txt
src/
 ├── app/
 ├── components/
 │    ├── ui/
 │    ├── dashboard/
 │    ├── maps/
 │    ├── forms/
 │    └── shared/
 ├── features/
 │    ├── auth/
 │    ├── master-reports/
 │    ├── tickets/
 │    ├── dashboard/
 │    ├── audit-log/
 │    └── users/
 ├── stores/
 ├── services/
 ├── mocks/
 ├── hooks/
 ├── lib/
 ├── types/
 └── constants/
```

---

# Mock Data Requirements

Create realistic mock data for:
- users
- master reports
- tickets
- ticket progress
- audit logs
- notifications
- dashboard statistics

Store simulation:
- localStorage
- mock services

---

# Technical Requirements

## Authentication
Mock JWT/localStorage auth.

## State Management
Use Zustand.

## Form Validation
Use React Hook Form + Zod.

## Data Fetching
Use TanStack Query with mock async fetchers.

## Maps
Use:
- Leaflet.js
- OpenStreetMap

---

# Important UX Requirements

## Mobile UX
Field officer workflow must be optimized for:
- one hand usage
- fast upload
- minimal typing
- quick status update

---

# Generate

Generate:
- full project structure
- reusable components
- page routing
- layouts
- mock services
- Zustand stores
- responsive dashboard
- mobile optimized pages
- reusable tables
- reusable forms
- reusable upload components
- map components
- kanban board components

DO NOT create backend API integration.
Use mock/localStorage only.



# BACKEND_GENERATION_PROMPT.md

# BNPB Disaster Progress Reporting App — Backend Generation Prompt

## Project Overview
Build a backend REST API for a disaster progress reporting system used by BNPB Indonesia.

The backend must support:
- disaster reporting
- ticket workflow
- progress tracking
- GPS validation
- role based access
- audit logging
- file upload

Architecture style:
- modular monolith
- scalable structure
- beginner-friendly maintenance

IMPORTANT:
- do NOT use microservices
- do NOT use websocket
- do NOT overengineer
- keep MVP architecture simple

---

# Backend Stack

Use:
- Golang
- Fiber or Gin
- GORM
- PostgreSQL
- JWT Authentication
- Clean modular architecture

---

# Required Modules

```txt
internal/
 ├── auth/
 ├── users/
 ├── roles/
 ├── master_reports/
 ├── tickets/
 ├── ticket_progress/
 ├── uploads/
 ├── dashboard/
 ├── audit_logs/
 ├── middleware/
 ├── database/
 └── shared/
```

---

# Main Concepts

## Master Report
Represents:
- disaster location
- operation area
- major disaster case

Examples:
- Flood at District A
- Broken bridge at Village B

One master report can have multiple tickets.

---

## Tickets
Represents:
- jobs
- phases
- tasks

Examples:
- Survey
- Cleanup
- Foundation Installation
- Asphalting

---

# User Roles

## Superadmin
Full access.

## Admin
Monitoring access.

## Mandor
- verify reports
- create tickets
- assign field officers
- approve ticket progress

## Field Officer
- create reports
- upload progress
- update ticket status until On Review

---

# Status Workflow

## Master Report Status
- Draft
- Pending Verification
- Active
- Completed
- Closed
- Reopened

## Ticket Status
- To Do
- In Progress
- On Review
- Revision
- Done

---

# Required Features

## Authentication
Features:
- login
- logout
- me endpoint
- JWT auth
- role middleware

---

# Master Report Module

Features:
- create report
- update report
- verify report
- reopen report
- close report
- list reports
- report detail
- filter reports

Fields:
- title
- disaster type
- province
- city
- district
- village optional
- address
- latitude
- longitude
- operation radius
- status

---

# Ticket Module

Features:
- create ticket
- assign ticket
- update status
- update progress
- revision request
- ticket history

Fields:
- title
- description
- assignee
- progress percentage
- estimated cost optional
- priority
- due date

---

# Ticket Progress Module

Features:
- upload progress
- upload images
- gps validation
- activity history

Fields:
- progress
- notes
- latitude
- longitude
- status
- images

---

# GPS Validation

Requirement:
- uploaded progress must be inside operation radius.

Logic:
- compare upload coordinate with master report coordinate
- reject upload if outside allowed radius

Implement simple Haversine formula.

---

# Upload Requirements

## Rules
- max 5 images
- max 2MB/image
- jpg/png/webp only

## Storage
Use:
- local storage

Prepare abstraction layer for future S3 migration.

---

# Audit Log Module

Track:
- login
- create
- update
- delete
- approval
- status changes

Fields:
- user
- action
- entity
- payload
- timestamp

---

# Dashboard Module

Provide endpoints for:
- total disasters
- total tickets
- province statistics
- disaster category statistics
- heatmap data

---

# Database Requirements

Use PostgreSQL.

Generate migrations/models for:
- users
- roles
- master_reports
- tickets
- ticket_progress
- attachments
- audit_logs

Use UUID primary keys.

---

# Suggested Database Schema

## users
- id
- name
- email
- password
- role_id
- created_at

## roles
- id
- name

## master_reports
- id
- title
- disaster_type
- province
- city
- district
- village
- address
- latitude
- longitude
- operation_radius
- status
- created_by

## tickets
- id
- master_report_id
- title
- description
- assignee_id
- status
- progress
- estimated_cost
- priority
- due_date

## ticket_progress
- id
- ticket_id
- progress
- notes
- latitude
- longitude
- status
- created_by

## attachments
- id
- entity_type
- entity_id
- file_path
- file_size

## audit_logs
- id
- user_id
- action
- entity_type
- entity_id
- payload

---

# API Requirements

## Auth
```txt
POST /auth/login
POST /auth/logout
GET /auth/me
```

## Master Reports
```txt
GET /master-reports
POST /master-reports
GET /master-reports/:id
PUT /master-reports/:id
POST /master-reports/:id/verify
POST /master-reports/:id/reopen
```

## Tickets
```txt
GET /tickets
POST /tickets
PUT /tickets/:id
POST /tickets/:id/status
POST /tickets/:id/review
```

## Ticket Progress
```txt
POST /ticket-progress
GET /ticket-progress/:ticketId
```

---

# Security Requirements

Implement:
- JWT middleware
- role middleware
- upload validation
- request validation
- rate limiting basic
- environment config

---

# Environment Requirements

Create:
```txt
.env.development
.env.staging
.env.production
```

---

# Project Requirements

Generate:
- modular clean structure
- handlers/controllers
- services
- repositories
- DTOs
- middlewares
- validation
- migrations
- upload service
- audit logger
- JWT auth
- role authorization
- docker-ready structure optional

Keep architecture:
- simple
- scalable
- maintainable
- beginner friendly

Avoid overengineering.

