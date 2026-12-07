# SerbisyoKo Frontend

**SerbisyoKo: A Web-Based Barangay Operations Management System** for Barangay Ugong, Valenzuela City.

This is the React + TypeScript web application that serves both the public barangay portal and the staff operations dashboard.

> **Backend Repository:** [https://github.com/jeremiahmadronio/barangay-ugong-management-system-backend](https://github.com/jeremiahmadronio/barangay-ugong-management-system-backend)

> **Full project information:** [https://maya-maya.vercel.app](https://maya-maya.vercel.app)

## Overview

SerbisyoKo replaces manual logbooks and paper records with one centralized system. This repository is the frontend SPA. It provides:

1. **Public Barangay Portal** — public access to barangay announcements, services, officials directory, events calendar, emergency hotlines, FAQs, and contact details (with CMS live-edit support for admins).
2. **Staff Operations Portal** — role- and department-aware workspace covering six core departments (Blotter, Lupon, VAWC, BCPC, Barangay Clearance, First-Time Job Seeker) plus executive oversight (Kapitana), Barangay Admin, and System Admin tools.

Residents do not have accounts; only authorized barangay personnel can sign in.

**Quality standard.** Aligned with **ISO/IEC 25010:2023**, the frontend addresses the following quality characteristics:

| ISO/IEC 25010:2023 | How the frontend addresses it |
| ------------------ | ----------------------------- |
| Functional Suitability | Dedicated intake forms, case detail views, printable certificates, analytics charts, and Excel exports per department |
| Interaction Capability (Usability) | Responsive desktop sidebar and floating mobile navigation, unified tables/badges, search/filter bars, and confirmation/feedback dialogs |
| Security | JWT session handling via Axios interceptors, MFA/TOTP verification flow, forced first-login password change, and permission-guarded UI actions |
| Compatibility | Works across desktop and mobile viewports with Tailwind CSS v4 responsive layouts |
| Maintainability | Feature-based folder structure (`src/features/`), reusable UI/report primitives (`src/components/`), typed API clients (`src/config/api/`), and JSDoc headers |

## Features

- **Public Portal & Live CMS:** Announcements, services, officials, upcoming events, emergency hotlines, and FAQs with inline edit mode for administrators.
- **Role-Based Workspace:** Automatic role/department routing (`SYSTEM_ADMIN`, `ADMIN`, `KAPITANA`, and department `OFFICER`s) with custom permission guards (`useUserPermissions`).
- **Six Core Department Modules:**
  - **Blotter:** Formal complaints, For the Record entries, mediation scheduling, hearing minutes, Paanyaya summons printing, and referral to Lupon.
  - **Lupon:** Conciliation hearings, Pangkat member tracking, 15-day extensions, and Certificate to File Action (CFA) generation.
  - **VAWC:** Confidential intake, risk/danger assessment, 15-day Barangay Protection Order (BPO) management, and inter-agency referrals with feedback logging.
  - **BCPC:** Child at Risk (CAR) and Child in Conflict with the Law (CICL) intake, custody/turnover logs, interventions, and inter-agency referrals.
  - **Barangay Clearance:** Resident search with derogatory check, dynamic certificate issuance, printable clearances, and archive vault.
  - **First-Time Job Seeker (FTJS):** RA 11261 application intake, certificate generation, notes, timeline, and re-issuance requests.
- **Reporting & Exports:** Recharts trend/donut/bar visualizations with insight panels and Excel (`.xlsx`) report exports.
- **System Administration:** Resident directory with family lineage tree, officer directory, user/permission management, audit logs, database backup management, and global archive/trash vault.

## Tech Stack

| Layer | Technology |
| ----- | ---------- |
| Framework | React 19.2, TypeScript 6.0 |
| Build Tool | Vite 8.1 |
| Styling | Tailwind CSS 4.3 (`@tailwindcss/vite`), `clsx`, `tailwind-merge` |
| Routing | React Router 7.18 |
| HTTP Client | Axios 1.18 |
| Charts & Motion | Recharts 3.10, Framer Motion 12.42, Lucide React |
| Documents & Exports | `pdf-lib`, `pdfjs-dist`, ExcelJS, SheetJS (`xlsx`) |
| Forms & Utilities | `date-fns`, `select-philippines-address`, `@react-google-maps/api` |
| Linting | Oxlint 1.71 |

## Getting Started

**Requirements:** Node.js 20+ (with npm) and a running instance of the [SerbisyoKo Backend](https://github.com/jeremiahmadronio/barangay-ugong-management-system-backend).

### 1. Clone and install

```bash
git clone https://github.com/jeremiahmadronio/barangay-ugong-management-system-frontend
cd barangay-ugong-management-system-frontend
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env      # Windows CMD: copy .env.example .env
```

Update `.env` to point to your backend API (see [Environment variables](#environment-variables)).

### 3. Run the development server

```bash
npm run dev
```

The app runs at `http://localhost:5173` (strict port configured in [`vite.config.ts`](vite.config.ts)). Make sure `CORS_ALLOWED_ORIGINS` in the backend includes `http://localhost:5173`.

### Available scripts

| Command | Description |
| ------- | ----------- |
| `npm run dev` | Start Vite dev server on port `5173` |
| `npm run build` | Type-check (`tsc -b`) and build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint across the project |

### Environment variables

| Variable | Description |
| -------- | ----------- |
| `VITE_API_BASE_URL` | Base URL of the backend REST API (e.g. `http://localhost:8080`) |
| `VITE_APP_NAME` | Application display name (e.g. `Barangay Information System`) |
| `VITE_GOOGLE_MAPS_API_KEY` | Optional Google Maps API key for the interactive map component (falls back to embedded map if unset) |

Never commit your real `.env` file.

## Modules & Routes

| Area | Routes | Purpose |
| ---- | ------ | ------- |
| **Public Portal** | `/`, `/services`, `/announcements`, `/officials`, `/events`, `/faq`, `/contact` | Public barangay information, services, announcements, and directory |
| **Authentication** | `/login`, `/mfa-verification`, `/forgot-password`, `/reset-code`, `/reset-password`, `/change-password-new-account` | Staff login, Email/TOTP MFA, password recovery, and first-login password setup |
| **System & Barangay Admin** | `/dashboard`, `/admin/dashboard`, `/users`, `/residents`, `/officers`, `/audit-logs`, `/backup`, `/archive`, `/admin/*` | System health, weekly department overview, RBAC user management, CMS management, audit logs, and backups |
| **Blotter** | `/blotter/dashboard`, `/blotter`, `/blotter/entry`, `/blotter/reports`, `/blotter/archive` | Formal complaints, For the Record entries, mediation hearings, and referrals to Lupon |
| **Lupon** | `/lupon/dashboard`, `/lupon/cases`, `/lupon/reports`, `/lupon/archive` | Conciliation hearings, Pangkat management, extensions, and CFA documents |
| **VAWC** | `/vawc/dashboard`, `/vawc/cases`, `/vawc/new`, `/vawc/reports`, `/vawc/archive` | Confidential VAWC cases, BPO issuance/service, and inter-agency referrals |
| **BCPC** | `/bcpc/dashboard`, `/bcpc/cases`, `/bcpc/new`, `/bcpc/reports`, `/bcpc/archive` | CAR/CICL cases, custody/turnover logs, interventions, and referrals |
| **Clearance** | `/clearance/dashboard`, `/clearance/issued`, `/clearance/issue`, `/clearance/reports`, `/clearance/archive` | Barangay clearance issuance, derogatory check, certificate printing, and reports |
| **FTJS** | `/ftjs`, `/ftjs/*` | First-Time Job Seeker applications, certificate printing, notes, and re-issuance |
| **Account Settings** | `/settings`, `/profile`, `/security` | Profile details, password update, and MFA/TOTP configuration |

## Architecture & Backend Integration

```mermaid
flowchart LR
    U[Browser] --> R[React SPA<br/>Routes & Features]
    R --> C[Context & Hooks<br/>Auth / Permissions / CMS]
    R --> A[API Services<br/>src/config/api/*]
    A -->|HTTPS + JWT Bearer| B[SerbisyoKo Backend<br/>Spring Boot REST API]
```

Each frontend module talks to its corresponding backend controller through typed service modules under `src/config/api/`:

| Frontend Module | Frontend API Service | Linked Backend Package / Controller |
| --------------- | -------------------- | ----------------------------------- |
| **Auth & MFA** | [`src/config/api/auth/`](src/config/api/auth) | [`auth/controller/AuthController.java`](https://github.com/jeremiahmadronio/barangay-ugong-management-system-backend/blob/main/src/main/java/com/barangay/auth/controller/AuthController.java) |
| **Blotter** | [`src/config/api/blotter/`](src/config/api/blotter) | [`cases/blotter/controller/BlotterController.java`](https://github.com/jeremiahmadronio/barangay-ugong-management-system-backend/blob/main/src/main/java/com/barangay/cases/blotter/controller/BlotterController.java) |
| **Lupon** | [`src/config/api/lupon/`](src/config/api/lupon) | [`cases/lupon/controller/LuponController.java`](https://github.com/jeremiahmadronio/barangay-ugong-management-system-backend/blob/main/src/main/java/com/barangay/cases/lupon/controller/LuponController.java) |
| **VAWC** | [`src/config/api/vawc/`](src/config/api/vawc) | [`cases/vawc/controller/VawcCaseController.java`](https://github.com/jeremiahmadronio/barangay-ugong-management-system-backend/blob/main/src/main/java/com/barangay/cases/vawc/controller/VawcCaseController.java) |
| **BCPC** | [`src/config/api/bcpc/`](src/config/api/bcpc) | [`cases/bcpc/controller/BcpcCaseController.java`](https://github.com/jeremiahmadronio/barangay-ugong-management-system-backend/blob/main/src/main/java/com/barangay/cases/bcpc/controller/BcpcCaseController.java) |
| **Clearance** | [`src/config/api/clearance/`](src/config/api/clearance) | [`clearance/controller/ClearanceController.java`](https://github.com/jeremiahmadronio/barangay-ugong-management-system-backend/blob/main/src/main/java/com/barangay/clearance/controller/ClearanceController.java) |
| **FTJS** | [`src/config/api/ftjs/`](src/config/api/ftjs) | [`ftjs/controller/FtjsController.java`](https://github.com/jeremiahmadronio/barangay-ugong-management-system-backend/blob/main/src/main/java/com/barangay/ftjs/controller/FtjsController.java) |
| **Kapitana** | [`src/config/api/kapitana/`](src/config/api/kapitana) | [`kapitana/controller/KapitanaDashboardController.java`](https://github.com/jeremiahmadronio/barangay-ugong-management-system-backend/blob/main/src/main/java/com/barangay/kapitana/controller/KapitanaDashboardController.java) |
| **Residents & Officers** | [`src/config/api/residents/`](src/config/api/residents), [`src/config/api/officers/`](src/config/api/officers) | [`people/resident/controller/ResidentController.java`](https://github.com/jeremiahmadronio/barangay-ugong-management-system-backend/blob/main/src/main/java/com/barangay/people/resident/controller/ResidentController.java), [`people/officer/controller/OfficerController.java`](https://github.com/jeremiahmadronio/barangay-ugong-management-system-backend/blob/main/src/main/java/com/barangay/people/officer/controller/OfficerController.java) |
| **Users & Admin** | [`src/config/api/users/`](src/config/api/users), [`src/config/api/admin/`](src/config/api/admin) | [`usermanagement/user/controller/SystemAdminController.java`](https://github.com/jeremiahmadronio/barangay-ugong-management-system-backend/blob/main/src/main/java/com/barangay/usermanagement/user/controller/SystemAdminController.java), [`AdminDashboardController.java`](https://github.com/jeremiahmadronio/barangay-ugong-management-system-backend/blob/main/src/main/java/com/barangay/usermanagement/user/controller/AdminDashboardController.java) |
| **CMS & Settings** | [`src/config/api/cms/`](src/config/api/cms) | [`contentmanagement/controller/`](https://github.com/jeremiahmadronio/barangay-ugong-management-system-backend/tree/main/src/main/java/com/barangay/contentmanagement/controller) |
| **Audit & Backups** | [`src/config/api/audit_logs/`](src/config/api/audit_logs), [`src/config/api/backup/`](src/config/api/backup) | [`zshared/audit/controller/AuditLogController.java`](https://github.com/jeremiahmadronio/barangay-ugong-management-system-backend/blob/main/src/main/java/com/barangay/zshared/audit/controller/AuditLogController.java), [`zshared/backup/controller/BackupController.java`](https://github.com/jeremiahmadronio/barangay-ugong-management-system-backend/blob/main/src/main/java/com/barangay/zshared/backup/controller/BackupController.java) |
| **Security & RBAC** | [`src/context/AuthContext.tsx`](src/context/AuthContext.tsx), [`src/hooks/useUserPermissions.ts`](src/hooks/useUserPermissions.ts) | [`zshared/security/SecurityConfig.java`](https://github.com/jeremiahmadronio/barangay-ugong-management-system-backend/blob/main/src/main/java/com/barangay/zshared/security/SecurityConfig.java), [`SecurityUtils.java`](https://github.com/jeremiahmadronio/barangay-ugong-management-system-backend/blob/main/src/main/java/com/barangay/zshared/security/SecurityUtils.java) |

## Project Structure

```
src/
├── components/
│   ├── EditableText.tsx          # Inline CMS live-edit text component
│   ├── reports/                  # Reusable Recharts panels, filters, insight boxes
│   └── ui/
│       ├── complaint_form/       # Shared Blotter, VAWC, and BCPC intake forms
│       ├── details/              # Case detail shells, notes, timeline, hearings, Paanyaya
│       ├── table/                # Responsive DataTable, filters, pagination, badges
│       └── *.tsx                 # Modals, dialogs, PageHeader, StatsCards, LoadingState
├── config/
│   ├── api/                      # Axios/fetch clients and typed per-module API services
│   ├── constants.ts              # App constants and base URL config
│   └── navigation.config.ts      # Role- and department-based navigation menus
├── context/
│   ├── AuthContext.tsx           # Auth state, JWT session, role/department helpers
│   └── WebsiteSettingsContext.tsx # Public CMS settings, theme variables, live-edit mode
├── features/
│   ├── admin/                    # Barangay Admin dashboard, users, archive vault
│   ├── auth/                     # Login, MFA verification, password reset, role routing
│   ├── bcpc/                     # BCPC cases, custody, referrals, interventions, reports
│   ├── blotter/                  # Blotter cases, mediation, Lupon referral, reports
│   ├── clearance/                # Clearance issuance, certificates, archive, reports
│   ├── ftjs/                     # FTJS intake, certificates, re-issuance, reports
│   ├── kapitana/                 # Executive dashboard for the Punong Barangay
│   ├── landing/                  # Public barangay portal pages and sections
│   ├── lupon/                    # Lupon conciliation, Pangkat, CFA, reports
│   ├── settings/                 # User profile, password, and MFA settings
│   ├── system_admin/             # Residents, officers, users, CMS, audit logs, backups
│   └── vawc/                     # VAWC cases, BPO management, referrals, reports
├── hooks/                        # useAuth, useDialogs, useUserPermissions
├── layouts/                      # MainLayout, Sidebar, MobileNav, PublicLayout
├── routes/
│   └── AppRoutes.tsx             # Public, auth, and protected route definitions
├── styles/                       # Global stylesheets
├── types/                        # Shared TypeScript definitions
└── utils/                        # Formatters and helper utilities
```

## Authors

**Jeremiah D. Madronio**

BS Information Technology, STI College Novaliches · October 2026

## License

Copyright (c) 2026 Jeremiah D. Madronio. All Rights Reserved.

This system was custom-built for Barangay Ugong, Valenzuela City, based on its own processes. The source code is available for viewing and academic review only. Copying, modifying, redistributing, or deploying it requires written permission.
