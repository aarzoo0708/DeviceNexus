# DeviceNexus

**DeviceNexus is an Electronics After-Sales Lifecycle Management System** for coordinating customer support after a device is purchased. It brings customer and device records, service work, warranty coverage, communications, and reminders into one workspace. The project demonstrates how an after-sales team can follow a device from customer registration through repair, warranty support, and follow-up.

The application is a React single-page app. Its demo API is JSON Server backed by `frontend/db.json`; it is not a production backend.

## Table of Contents

- [Project Overview](#project-overview)
- [Features and Modules](#features-and-modules)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Installation and Setup](#installation-and-setup)
- [API Documentation](#api-documentation)
- [Data Integrity and Business Logic](#data-integrity-and-business-logic)
- [Testing and Verification](#testing-and-verification)
- [Future Improvements](#future-improvements)
- [Team](#team)

## Project Overview

DeviceNexus supports common electronics after-sales workflows:

1. Sign in to the workspace and review operational summaries.
2. Create customer profiles and register devices with customer, model, and serial-number details.
3. Log interactions and open service requests for a customer's device.
4. Track service-request status and its timeline, review warranty coverage, and schedule follow-ups.
5. Return to customer and device records to review their retained service history.

The project addresses fragmented service records and follow-up work by connecting those records with customer and device IDs. It is intended for a college project and portfolio demonstration. Authentication and JSON Server are demonstration implementations, not production security or infrastructure.

## Features and Modules

- **Authentication and Login:** Sign in against the `users` collection, create demo accounts, preserve a sanitized session in browser `localStorage`, and protect workspace routes. The login page includes preset demo account shortcuts.
- **Dashboard and analytics:** Displays customer, device, open-request, and active-warranty KPIs; a service-request status pipeline; warranty alerts; recent activity; and shortcuts. Values are derived from records loaded into `DataContext`.
- **Customer Management:** List/search customers, create profiles, view related devices and service-request history, edit customer details, and archive a customer.
- **Device Management:** Register, view, and edit devices; track device status and warranty; and archive devices. Devices with unresolved service requests are marked **Retired** instead of archived.
- **Interactions:** Record customer communications by phone, WhatsApp, email, or service visit.
- **Notifications:** View notifications, mark them read, dismiss one, or clear the notification list.
- **Service Requests:** Create and search tickets, filter by status, inspect request details, and update status with a timeline entry.
- **Warranty Management:** Register and view warranty records, calculate status from expiry dates, and extend a warranty.
- **Follow-ups and reminders:** Schedule customer follow-ups linked to a service request, interaction, or general reminder; complete or reschedule them.
- **User Profile and Settings:** Fetch and edit the signed-in user's profile; choose a theme and save workspace preferences. Settings also provides a demo-data reset action.

**Archiving:** Customers and devices receive an `archivedAt` timestamp instead of being permanently deleted through the application. Their records and historical relationships remain available. Archived customers and devices are omitted from new-record selection dropdowns. The customer’s business `status` field remains separate from the archive marker.

## Technology Stack

| Area | Technologies present in the project |
| --- | --- |
| Frontend | React 19, JSX, Vite 8 |
| Routing | React Router 8 |
| Styling | Tailwind CSS 4 through `@tailwindcss/vite`, project CSS, CSS Modules, Inter web font |
| API client | Axios, wrapped by `frontend/src/services/api.js` |
| Demo backend | JSON Server 0.17.4 |
| Data/state | React Context (`DataContext`, `AuthContext`, `ThemeContext`), React component state, browser `localStorage`, JSON file storage in `db.json` |
| Tests | Jest 30, `jest-environment-jsdom`, React Testing Library, `user-event`, Babel |
| Icons | `react-icons` |
| Code checks | ESLint 10 |

There is no charting library in the dependencies; Dashboard analytics and status summaries are derived and rendered by the application components.

## Project Architecture

### Folder responsibilities

- `src/components/` contains shared controls and module-specific forms, dialogs, tables, and Dashboard sections.
- `src/pages/` contains routed pages and their Jest tests.
- `src/contexts/` shares business data, the authenticated demo session, and theme state.
- `src/services/api.js` configures the Axios client and exports `get`, `post`, `put`, `patch`, and `del` helpers. Its base URL comes from `VITE_API_URL`, defaulting to `http://localhost:3001`.
- `src/hooks/useJsonCollection.js` loads JSON Server collections with loading, error, retry, and request-abort handling.
- `src/utils/` contains validation, date formatting, and sequential ID generation helpers. `idGenerator.js` is used for service requests, warranties, and follow-ups.
- `src/data/initialData.js` contains fallback/reset demo records.
- `db.json` is the watched JSON Server database file. Its top-level arrays become API collections.
- Jest, Babel, ESLint, and Vite configuration files live in `frontend/`.

### Repository tree

```text
DeviceNexus/
├── README.md
└── frontend/
    ├── db.json
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js
    ├── babel.config.cjs
    ├── jest.config.cjs
    ├── jest.setup.cjs
    ├── eslint.config.js
    ├── index.html
    ├── public/
    │   └── favicon.svg
    └── src/
        ├── main.jsx
        ├── router.jsx
        ├── index.css
        ├── contexts/
        │   ├── AuthContext.jsx
        │   ├── DataContext.jsx
        │   └── ThemeContext.jsx
        ├── data/
        │   └── initialData.js
        ├── hooks/
        │   └── useJsonCollection.js
        ├── services/
        │   └── api.js
        ├── utils/
        │   ├── dateFormat.js
        │   ├── idGenerator.js
        │   ├── idGenerator.test.js
        │   └── validation.js
        ├── components/
        │   ├── common/
        │   ├── customers/
        │   ├── dashboard/
        │   ├── devices/
        │   ├── followUps/
        │   ├── interactions/
        │   ├── layout/
        │   ├── serviceRequests/
        │   └── warranty/
        └── pages/
            ├── AddCustomer.jsx
            ├── CustomerDetails.jsx and CustomerDetails.test.jsx
            ├── Customers.jsx and Customers.test.jsx
            ├── Dashboard.jsx
            ├── Devices.jsx and Devices.test.jsx
            ├── FollowUps.jsx and FollowUps.test.jsx
            ├── Interactions.jsx and Interactions.test.jsx
            ├── Login.jsx and Login.test.jsx
            ├── NotFound.jsx
            ├── Profile.jsx and Profile.test.jsx
            ├── ServiceRequests.jsx and ServiceRequests.test.jsx
            ├── Settings.jsx and Settings.test.jsx
            └── Warranty.jsx and Warranty.test.jsx
```

`main.jsx` composes the theme, data, and authentication providers with the router. `router.jsx` defines the login route and protected workspace routes, using lazy page imports and `Suspense` loading.

## Installation and Setup

### 1. Clone and install

```powershell
git clone <repository-url>
cd DeviceNexus\frontend
npm install
```

Replace `<repository-url>` with the repository's clone URL. Install dependencies from `frontend/`, where the project `package.json` and lockfile are located.

### 2. Configure the API URL (optional)

No environment variable is required for local development. The API defaults to `http://localhost:3001`. To use a different JSON Server URL, set `VITE_API_URL` before starting Vite:

```powershell
$env:VITE_API_URL = "http://localhost:3001"
```

Vite environment variables are embedded when the frontend starts/builds. Run JSON Server at the matching API address.

### 3. Start the backend and frontend

Use **two terminals**, both in `DeviceNexus\frontend`.

**Terminal 1 — JSON Server** (configured port `3001`):

```powershell
npm run server
```

This runs `json-server --watch db.json --port 3001 --foreignKeySuffix _id`.

**Terminal 2 — Vite** (Vite's default development port, normally `5173`):

```powershell
npm run dev
```

Open the local URL printed by Vite. Keep JSON Server running while using API-connected modules.

### 4. Tests and production build

Run these commands from `frontend/`:

```powershell
npm test -- --runInBand
npm run build
npm run preview
```

Other available script: `npm run lint`.

### Production deployment (Vercel + Render)

The production configuration keeps the Vite frontend and JSON Server API as separate services. The JSON Server database must live on Render's persistent disk: the service filesystem outside the disk is ephemeral and can be replaced during deploys or restarts.

#### Render JSON Server

The repository-root `render.yaml` defines a Render web service with `frontend/` as its root, `npm ci` as its build command, `npm run server:render` as its start command, and a 1 GB persistent disk mounted at `/var/data`. Create the service from this Blueprint (or enter those same settings in the Render dashboard). A persistent disk requires a paid Render instance. Render supplies `PORT`; the start script binds JSON Server to `0.0.0.0` and writes to `/var/data/db.json`.

On the first start with a newly provisioned/empty disk, the script copies the existing `frontend/db.json` seed to `/var/data/db.json`. It never overwrites a database already on the disk, so later deploys and restarts keep live data. Verify the first deployment logs show `Initialized persistent database...` before using the API. For a deliberate re-seed, take a backup of the disk database first; then replace `/var/data/db.json` with the reviewed seed through an approved maintenance procedure and restart the service. Do not delete or reset the disk to troubleshoot a deployment. The seed includes demo accounts with plaintext sample passwords, so retain demo-only data and credentials.

Render settings:

| Setting | Value |
| --- | --- |
| Service type | Web Service |
| Runtime | Node |
| Root directory | `frontend` |
| Build command | `npm ci` |
| Start command | `npm run server:render` |
| Persistent disk mount | `/var/data` |
| Persistent disk size | 1 GB |
| Bind address and port | `0.0.0.0:$PORT` (provided by Render) |

No production hostname or secret is stored in the repository. Copy the deployed Render service's HTTPS URL from its dashboard for the Vercel setting below.

#### Vercel frontend

Import the repository into Vercel and set the project **Root Directory** to `frontend`. The checked-in `frontend/vercel.json` sets the Vite build command, `dist` output, and SPA route fallback. Add `VITE_API_URL` in Vercel's Environment Variables for each environment that should use the deployed API; set its value to the Render service's HTTPS origin (no endpoint path, for example the URL shown in the Render dashboard). Redeploy after setting or changing it because Vite embeds this value at build time. Do not add credentials or other secrets to a `VITE_` variable; values with that prefix are public in the browser bundle.

Vercel settings:

| Setting | Value |
| --- | --- |
| Framework preset | Vite (or Other) |
| Root directory | `frontend` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment variable | `VITE_API_URL` = deployed Render HTTPS origin |

The current app and JSON Server demo API do not implement production authentication, authorization, or database migration/backup controls. The Render disk preserves the JSON file across deploys, but does not provide database transactions or a managed database backup policy; treat the deployment as a persistent demo and arrange separate backups before relying on its data.

### Demo sign-in

The seeded demo users use the password `demo123`:

| Name | Role | Email |
| --- | --- | --- |
| Alex Morgan | Service Manager | `alex.morgan@devicenexus.io` |
| Sameer Verma | Senior Technician | `sameer.verma@devicenexus.io` |
| Aman Gupta | Display Specialist | `aman.gupta@devicenexus.io` |
| Priya Nair | Support Executive | `priya.nair@devicenexus.io` |

These are sample credentials only. JSON Server stores demo passwords as plain JSON data, and the app has no production-grade authentication/authorization layer. Do not use real credentials.

## API Documentation

**Base URL:** `http://localhost:3001` by default. The routes below describe operations the frontend currently uses. JSON Server itself exposes generic REST operations for its collections, but an HTTP method being available on the server does not mean the app has a corresponding UI workflow.

| Collection / endpoint | Implemented application operations | Notes |
| --- | --- | --- |
| `/customers` | `GET`, `POST`, `PUT`, `PATCH` | List/create/edit customers. `PATCH /customers/:id` sets `archivedAt` for archive; the app does not permanently delete customers. |
| `/devices` | `GET`, `POST`, `PUT`, `PATCH` | List/register/edit; `PATCH` updates status for retirement or sets `archivedAt`. The app does not permanently delete devices. |
| `/interactions` | `GET`, `POST` | List and log customer interactions. |
| `/notifications` | `GET`, `PATCH`, `DELETE` | Read notifications, mark read via PATCH, dismiss one or clear all via DELETE. |
| `/serviceRequests` | `GET`, `POST`, `PATCH` | List/create requests; status updates PATCH the status and timeline. |
| `/warranties` | `GET`, `POST`, `PATCH` | List/register; PATCH is used to extend/update a warranty. |
| `/followUps` | `GET`, `POST`, `PATCH` | List/schedule; PATCH completes or reschedules a follow-up. |
| `/users` | `GET`, `POST` | Authentication looks up users by email; account registration creates a user. |
| `/users/:id` | `GET`, `PATCH` | Profile fetch and partial update. The profile update payload contains editable fields and does not replace the stored password. |

All JSON Server collections also support the server's generic `GET /:id`, `PUT`, `PATCH`, and `DELETE` routes. Except where noted in the table, those generic routes are not used as application workflows.

Examples:

```powershell
Invoke-RestMethod http://localhost:3001/customers
Invoke-RestMethod http://localhost:3001/serviceRequests
Invoke-RestMethod http://localhost:3001/users/USR-001
```

For mutations, prefer the application or disposable records. Do not run example `DELETE` requests against seeded data.

## Data Integrity and Business Logic

### Data flow and synchronization

At startup, `DataProvider` initializes six business collections and requests customers, devices, service requests, warranties, interactions, and follow-ups from JSON Server. It shares those collections through `useAppData()` and persists the current Context values to `localStorage`. Pages may also fetch their own collection for table loading/retry state. Successful create/update flows use returned API records to update the page and, where integrated, Context.

Service-request status updates PATCH the server and pass the returned record to `DataContext`. The Context merges that response into the existing record, retaining server-returned fields such as timeline and relationships. Dashboard KPIs, service pipeline, warranty alerts, and recent activity derive their values from Context, so Context updates are reflected when the Dashboard is rendered in the same app session. This is client-side state synchronization, not server push or cross-client live sync.

Notifications use collection state in the navbar rather than the business collections in `DataContext`. Theme, alert preferences, pagination preference, and the demo session also use browser `localStorage`.

### Forms and failures

Forms validate input before sending requests. Interactions, Service Requests, Warranty, and Follow-ups keep their modal open and preserve entered values when a create request fails; success closes the modal. Profile state and session are updated only after a successful profile PATCH. Collection pages that use `useJsonCollection` expose loading/error states and retry where provided.

### Archiving and relationships

Customer/device archiving sets an ISO `archivedAt` timestamp with PATCH. It does not use the customer's `Inactive` status, remove related records, or rewrite their foreign keys. Archived records remain available for historical views and are filtered out of new-record selectors. Devices with a non-resolved service request are retired instead of archived.

### IDs

Service Requests, Warranties, and Follow-ups use sequential numeric IDs in the existing `REQ-`, `WAR-`, and `FLP-` formats. The generator chooses the next value after the largest matching ID found in the loaded page and Context records. This avoids collisions with records already loaded by that client, but it is not an atomic server-side allocator: concurrent clients can select the same next ID. A production backend should allocate IDs atomically.

### Storage and limitations

`db.json` is a JSON Server file database, not a relational or production database. Relationships are maintained by IDs in the records. `DataContext` also writes its collections to local storage, and `initialData.js` provides fallback/reset data. The Settings reset action resets client-side demo state; it is not a migration or production database reset mechanism.

## Testing and Verification

The project uses Jest with the `jsdom` environment, Babel for JSX/ES module transformation, React Testing Library, and `user-event`. The API is mocked in page tests, so those tests verify UI behavior against mocked responses rather than a live browser/API session.

At the latest recorded verification:

- **Automated tests:** 13 suites passed, 43 tests passed.
- **Production build:** `npm run build` completed successfully.
- **JSON Server runtime API check:** Disposable records exercised collection GETs, create/update/archive operations, profile password retention, authentication user lookup, ID uniqueness against the current data, and historical relationship retention. Test records were cleaned up afterward.
- **Live browser UI verification:** Not performed. API runtime checks and mocked Jest tests do not establish end-to-end behavior in a real browser.

## Future Improvements

- Add backend-side atomic ID allocation to remove cross-client ID races.
- Replace demo authentication with a secure identity/session system and server-side authorization.
- Add browser-based end-to-end tests against a running frontend and JSON Server.
- Move from JSON Server and `db.json` to a production database with migrations, constraints, and backups.
- Add cross-client refresh or push synchronization if multi-user live updates become a requirement.

## Team

The existing project notes identify these team members and areas of contribution:

| Member | Documented focus |
| --- | --- |
| Aarzoo | Customers, Profile, testing infrastructure |
| Khwaish | JSON Server/API setup, Devices, Interactions, Notifications |
| Lovish | Authentication, Service Requests, Warranty, Follow-ups, routing and shared optimization |
