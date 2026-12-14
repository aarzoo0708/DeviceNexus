# DeviceNexus

### Electronics After-Sales Lifecycle Management

DeviceNexus brings customer, device, warranty, service, and follow-up records into one workspace. It helps an electronics after-sales team keep service history connected to the customer and device it belongs to, track repair requests, and manage warranty coverage and callbacks.

**Key capabilities:** customer and device records · service-request tracking · warranty management · customer interactions · notifications · follow-up reminders

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![JSON Server](https://img.shields.io/badge/JSON_Server-0.17.4-000000)](https://github.com/typicode/json-server)
[![Jest](https://img.shields.io/badge/Jest-30-C21325?logo=jest&logoColor=white)](https://jestjs.io/)

## Table of Contents

- [Live Demo](#live-demo)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Team Contributions](#team-contributions)
- [Getting Started](#getting-started)
- [API Reference](#api-reference)
- [Data Integrity and Business Logic](#data-integrity-and-business-logic)
- [Testing and Quality](#testing-and-quality)
- [Deployment](#deployment)
- [Known Limitations and Future Work](#known-limitations-and-future-work)

## Live Demo

- **Frontend:** A Vercel deployment URL is not present in the checked-in repository or its deployment documentation. The live URL could not be verified, so it is not listed here.
- **Backend API:** [https://devicenexus-api.onrender.com](https://devicenexus-api.onrender.com)
- **Source repository:** [github.com/aarzoo0708/DeviceNexus](https://github.com/aarzoo0708/DeviceNexus)

The backend runs on Render Free. Free services can spin down after inactivity, and their ephemeral files can be lost after spin-down, restart, or redeployment. The API initializes from the demo seed when the service starts, so changes made to live demo data may reset.

## Features

| Module | Implemented functionality |
| --- | --- |
| **Authentication and Login** | Looks up accounts in the JSON Server `users` collection, supports demo account registration, protects workspace routes, and keeps a sanitized signed-in user in browser storage. This is demonstration authentication, not a secure identity system. |
| **Dashboard and analytics** | Shows customer, device, service-request, and warranty summaries, service status pipeline, warranty alerts, recent activity, and shortcuts using loaded application data. |
| **Customer Management** | Search and view customers, add and edit records, inspect related devices and service history, and archive customers with an `archivedAt` timestamp. |
| **Device Management** | Register, search, view, and edit devices; track customer and warranty relationships; archive devices when allowed; and retire devices with unresolved service requests. |
| **Interactions** | Log customer communications, including phone, WhatsApp, email, and service visits, linked to a customer. |
| **Notifications** | View notifications, mark them read, dismiss an individual item, or clear the list. |
| **Service Requests** | Create and search requests, filter by status, inspect details, and update status. Status changes add an entry to the request timeline. |
| **Warranty Management** | Register and view warranties, calculate status from expiry dates, and extend coverage. |
| **Follow-ups and reminders** | Schedule follow-ups linked to a customer and optionally a request or interaction; complete or reschedule them. |
| **Profile Management** | Load and edit the signed-in user's profile. A successful profile update is sent to the API before the local session is updated. |
| **Settings** | Change the theme and save alert/display preferences in browser storage. The reset control reports that a full reset was not run because JSON Server cannot reset collections atomically. |

Customer and device archiving is a soft archive: it records `archivedAt` without deleting the entity or rewriting its historical relationships. Archived entities are excluded from new-record selectors; existing historical records remain linked. If a device has an unresolved service request, the app retires the device rather than archiving it.

Forms validate input before sending requests. Create dialogs for interactions, service requests, warranties, and follow-ups preserve entered values when the API request fails so the user can correct or retry. Collection views provide loading and error states, and retry controls where implemented.

## Technology Stack

| Category | Technologies used |
| --- | --- |
| Frontend | React 19, JavaScript, JSX, Vite 8 |
| Backend/API | JSON Server 0.17.4; Axios client in the frontend |
| Data storage | `frontend/db.json` for local JSON Server; Render Free runtime uses an ephemeral copy initialized from that seed; browser `localStorage` stores client-side collection cache, preferences, and sanitized session |
| Routing and state | React Router 8, React Context (`DataContext`, `AuthContext`, `ThemeContext`), React component state |
| Styling and icons | Tailwind CSS 4 via `@tailwindcss/vite`, CSS, CSS Modules, `react-icons` |
| Testing | Jest 30, `jest-environment-jsdom`, React Testing Library, `user-event`, Babel transforms |
| Development tools | ESLint 10, Vite, npm |
| Deployment | Vercel for the Vite frontend; Render Free for the JSON Server API |

## Project Architecture

```text
DeviceNexus/
├── README.md
├── render.yaml
└── frontend/
    ├── db.json
    ├── package.json
    ├── package-lock.json
    ├── vercel.json
    ├── vite.config.js
    ├── scripts/
    │   └── start-render-server.js
    ├── public/
    │   └── favicon.svg
    └── src/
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
        ├── contexts/
        ├── data/
        ├── hooks/
        ├── pages/
        ├── services/
        ├── utils/
        ├── __mocks__/
        ├── main.jsx
        ├── router.jsx
        └── index.css
```

- `frontend/src/components/` contains shared interface elements and module-specific forms, detail views, filters, and dashboard sections.
- `frontend/src/pages/` contains the routed screens. Page-level Jest tests are alongside applicable pages.
- `frontend/src/contexts/` contains shared data, authentication, and theme state providers. `DataContext` loads each business collection and notifications once, records sync state, and provides retries to all consumers.
- `frontend/src/services/` contains the Axios API client and shared request helpers. Its base URL uses `VITE_API_URL`, falling back to `http://localhost:3001`.
- `frontend/src/utils/` contains validation, date formatting, and sequential ID helpers. `idGenerator.test.js` tests ID generation.
- `frontend/src/data/` contains client-side initial/fallback data.
- `frontend/src/hooks/` contains `useJsonCollection`, which loads a collection and tracks loading, error, and retry state.
- `frontend/src/__mocks__/` contains the CSS module mock used by Jest.
- `frontend/db.json` is the local JSON Server database and the committed seed copied by the Render startup script. It is not modified by that script.
- `frontend/scripts/start-render-server.js` creates an ephemeral runtime copy of the seed and starts JSON Server for Render.
- There is no `frontend/src/assets/` directory in the current repository; the favicon is in `frontend/public/`.

`main.jsx` composes the theme, data, and authentication providers around the router. `router.jsx` defines the login page and protected workspace routes, with lazy-loaded pages.

## Team Contributions

The responsibility mapping below reflects the confirmed team assignments. The listed paths show where the related functionality exists in the repository; they are implementation references and are not intended to claim authorship beyond those confirmed responsibilities.

| Member | Main Responsibilities | Key Implementation Details | Important Files |
| --- | --- | --- | --- |
| **Member 1 — Aarzoo** | Customer Management; Profile Management; Settings shared with Member 3; testing for assigned modules; customer-related API integration and UI functionality | Customer list, detail, create, edit, and archive flows; customer-related API requests; profile reads and updates; workspace preferences. Settings work is shared with Member 3. | `frontend/src/pages/Customers.jsx`, `frontend/src/pages/AddCustomer.jsx`, `frontend/src/pages/CustomerDetails.jsx`, `frontend/src/pages/Customers.test.jsx`, `frontend/src/pages/CustomerDetails.test.jsx`, `frontend/src/components/customers/`, `frontend/src/pages/Profile.jsx`, `frontend/src/pages/Profile.test.jsx`, `frontend/src/pages/Settings.jsx`, `frontend/src/pages/Settings.test.jsx`, `frontend/src/services/api.js` |
| **Member 2 — Khwaish** | Devices Management; Interactions Management; Notifications Management; JSON Server implementation; backend setup and configuration; database seed data and collection integration; API integration for assigned modules | Implemented the JSON Server backend setup. The local server command, database collections and seed, and Render startup configuration connect the app's assigned modules to the backend. Notifications are implemented in the shared navigation UI; there is no separate `Notifications.jsx` page. | `frontend/src/pages/Devices.jsx`, `frontend/src/pages/Devices.test.jsx`, `frontend/src/components/devices/`, `frontend/src/pages/Interactions.jsx`, `frontend/src/pages/Interactions.test.jsx`, `frontend/src/components/interactions/`, `frontend/src/components/layout/Navbar.jsx`, `frontend/src/components/layout/Navbar.test.jsx`, `frontend/src/components/layout/NotificationDropdown.jsx`, `frontend/db.json`, `frontend/package.json`, `frontend/scripts/start-render-server.js`, `render.yaml`, `frontend/src/services/api.js` |
| **Member 3 — Lovish** | Service Request Management; Warranty Management; Follow-up Management; Authentication; Login and Signup; Protected Routes and authentication/session flow; Settings shared with Member 1 | Implemented authentication and protected-route functionality, including login, account registration, session handling, and access protection for workspace routes. Also owns service-request, warranty, and follow-up workflows. Settings work is shared with Member 1. | `frontend/src/pages/Login.jsx`, `frontend/src/pages/Login.test.jsx`, `frontend/src/contexts/AuthContext.jsx`, `frontend/src/components/common/ProtectedRoute/ProtectedRoute.jsx`, `frontend/src/components/common/ProtectedRoute/ProtectedRoute.test.jsx`, `frontend/src/router.jsx`, `frontend/src/pages/ServiceRequests.jsx`, `frontend/src/pages/ServiceRequests.test.jsx`, `frontend/src/components/serviceRequests/`, `frontend/src/pages/Warranty.jsx`, `frontend/src/pages/Warranty.test.jsx`, `frontend/src/components/warranty/`, `frontend/src/pages/FollowUps.jsx`, `frontend/src/pages/FollowUps.test.jsx`, `frontend/src/components/followUps/`, `frontend/src/pages/Settings.jsx`, `frontend/src/pages/Settings.test.jsx` |

**Shared team contributions:** overall frontend-backend integration; `DataContext` integration and synchronization; relationships across customers, devices, service requests, warranties, interactions, and follow-ups; testing and debugging across modules; deployment preparation and project integration. Relevant files include `frontend/src/contexts/DataContext.jsx`, `frontend/src/services/api.js`, `frontend/src/router.jsx`, `frontend/package.json`, `frontend/db.json`, `frontend/scripts/start-render-server.js`, `render.yaml`, and `frontend/vercel.json`.

## Getting Started

### Prerequisites

- Node.js compatible with the installed Vite version (Node.js 20.19+ or 22.12+).
- npm, included with Node.js.
- Windows PowerShell or another terminal.

### Install and run locally

Clone the repository and enter the frontend project directory:

```powershell
git clone https://github.com/aarzoo0708/DeviceNexus.git
cd DeviceNexus\frontend
npm.cmd install
```

Start the JSON Server in the first terminal. This existing local command watches `frontend/db.json` and serves the API on port 3001:

```powershell
npm.cmd run server
```

In a second terminal, enter `DeviceNexus\frontend` and start Vite:

```powershell
cd DeviceNexus\frontend
npm.cmd run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). The API base URL defaults to `http://localhost:3001`, so no local environment variable is required. To override it in PowerShell, set the variable before starting Vite:

```powershell
$env:VITE_API_URL = "http://localhost:3001"
npm.cmd run dev
```

### Demo Accounts (Quick Sign-In)

For team testing and viva showcase, sign in using any of the 4 pre-seeded accounts in `frontend/db.json` (available via **Quick team sign-in** on `/login`, all sharing demo password **`demo123`**):

| Name | Role | Email | Password |
| --- | --- | --- | --- |
| Alex Morgan | Service Manager | `alex.morgan@devicenexus.io` | `demo123` |
| Sameer Verma | Senior Technician | `sameer.verma@devicenexus.io` | `demo123` |
| Aman Gupta | Display Specialist | `aman.gupta@devicenexus.io` | `demo123` |
| Priya Nair | Support Executive | `priya.nair@devicenexus.io` | `demo123` |

> **Team note:** Please use the Quick Demo accounts above when accessing the app across teammates' machines. Accounts created via **Create Account** are saved only in your local `frontend/db.json` (or in Render's temporary copy until restart) and are not synced to other machines unless `db.json` is committed.

Run tests and create a production build from `frontend/`:

```powershell
npm.cmd test -- --runInBand
npm.cmd run build
```

Other package scripts are `npm run lint` and `npm run preview` (the latter serves a previously built `dist/` directory). `npm.cmd` is used above for compatibility with PowerShell configurations that block the `npm.ps1` shim.

## API Reference

The frontend uses JSON Server collection endpoints. Methods below list the operations used by the application, not every generic method JSON Server may expose.

| Endpoint | Methods used | Application operations |
| --- | --- | --- |
| `/customers` | `GET`, `POST`, `PUT`, `PATCH` | List and create customers, replace an edited customer, and set `archivedAt` using `PATCH /customers/:id`. |
| `/devices` | `GET`, `POST`, `PUT`, `PATCH` | List/register/edit devices; patch status for retirement or set `archivedAt` for archive. |
| `/interactions` | `GET`, `POST` | List and log customer interactions. |
| `/notifications` | `GET`, `PATCH`, `DELETE` | Load notifications, mark them read, dismiss one, or clear notifications. |
| `/serviceRequests` | `GET`, `POST`, `PATCH` | Load and create requests; patch status and timeline after a status change. |
| `/warranties` | `GET`, `POST`, `PATCH` | Load/register warranties and patch warranty details when extending coverage. |
| `/followUps` | `GET`, `POST`, `PATCH` | Load/schedule follow-ups and patch completion or rescheduling details. |
| `/users` | `GET`, `POST` | Look up accounts by email and create a demo account. |
| `/users/:id` | `GET`, `PATCH` | Fetch a profile and patch editable profile fields. The profile update does not replace the stored password. |

For local examples, start the JSON Server first:

```powershell
Invoke-RestMethod http://localhost:3001/customers
Invoke-RestMethod http://localhost:3001/serviceRequests
```

## Data Integrity and Business Logic

- **Context synchronization:** `DataContext` initializes customers, devices, service requests, warranties, interactions, follow-ups, and notifications from browser storage, then requests each server collection once. Local changes made during an initial request are merged with the server response by record ID. Failed loads are shown as unsynced saved/demo data and can be retried. Context collections are saved to `localStorage`; this is client-side state, not cross-client synchronization.
- **Dashboard totals:** archived customers and devices are excluded from their totals. Open requests include New, Assigned, In Progress, and On Hold; Resolved is shown in the pipeline. Duplicate request IDs are counted once. Active warranties are counted by distinct device with a valid future expiry date.
- **Follow-up status:** unfinished follow-ups with a valid due date before today display as Overdue. This display status is derived at runtime and does not rewrite the stored record; completed follow-ups remain Completed.
- **Service request timeline:** a status update is sent to the API with the new timeline, and the response is merged into Context. This preserves server-returned fields and lets the dashboard reflect the update during the current app session.
- **Failed creates:** interaction, service request, warranty, and follow-up forms retain their entries when a POST fails. The user can retry without re-entering the form.
- **Soft archiving:** customer and device archive actions PATCH an ISO `archivedAt` timestamp. Historical references remain; the app does not delete related records or rewrite foreign keys. Archived customers/devices are filtered from new-record selectors. Devices with unresolved requests are retired instead of archived.
- **Sequential IDs:** service requests, warranties, and follow-ups use `REQ-`, `WAR-`, and `FLP-` IDs. The client finds the next number based on records it has loaded. Allocation is not atomic, so simultaneous clients can choose the same ID. A production backend should allocate IDs centrally and atomically.
- **Data reset:** the Settings reset control intentionally does not reset data because several independent JSON Server requests could leave a partial reset. Render Free's runtime database is separately reinitialized from the seed on a fresh service process.

## Testing and Quality

The project uses Jest with `jsdom`, Babel, React Testing Library, and `user-event`. The latest local verification completed **16 test suites and 61 tests successfully**. Page-level tests mock API calls in many cases, so they verify UI behavior against mocked responses rather than against the deployed service.

The project notes also record a JSON Server runtime API check using disposable records for collection reads, mutations, archiving, profile password retention, user lookup, and relationship retention. Those notes say the disposable records were cleaned up. This is separate from the mocked Jest tests.

The production Vite build and ESLint checks have been verified successfully. Full live-browser end-to-end testing is not recorded as completed; automated tests and API checks do not establish browser behavior against the deployed frontend and backend together.

## Deployment

### Vercel frontend

The Vite app is configured in `frontend/vercel.json`. Set the Vercel project root directory to `frontend`, build with `npm run build`, and use `dist` as the output directory. The Vercel rewrite sends app routes to `index.html` for client-side routing.

Set `VITE_API_URL` in Vercel's Environment Variables to the Render API origin. Vite embeds this variable at build time, so redeploy after changing it. Do not put secrets in `VITE_` variables because they are exposed in the browser bundle. The actual Vercel URL is not documented in this repository; see [Live Demo](#live-demo).

The Vercel dashboard environment could not be inspected from the repository. Before a deployment, manually confirm that `VITE_API_URL` is set to the Render API origin for the target Vercel environment; without it, the frontend uses the localhost development fallback.

### Render Free JSON Server backend

The root `render.yaml` configures a Node web service with plan `free`, root directory `frontend`, build command `npm ci`, and start command `npm run server:render`. The startup script reads the committed `frontend/db.json`, copies it into a new unique directory under the operating system's temporary directory, and starts JSON Server against that runtime copy. JSON Server binds to `0.0.0.0` and uses Render's `process.env.PORT`. The local `npm run server` command continues to use `frontend/db.json` directly.

Render Free uses ephemeral storage. **Runtime changes can be lost after spin-down, restart, or redeployment; every fresh process starts from the committed seed.** No persistent disk or paid database is configured. The seed contains demo account records; do not use real credentials or sensitive data.

## Known Limitations and Future Work

- **Ephemeral backend data:** Render Free does not provide persistence for the JSON Server runtime file. Move to a persistent database before depending on retained records.
- **Authentication and authorization (DEMO ONLY):** the current demo checks credentials against JSON data in the browser, stores password values in JSON Server, trusts a localStorage session flag for route access, and has no server-side authorization. It is not production-secure. A future secure version requires a custom authenticated backend or identity provider, server-side password hashing and credential verification, secure session cookies or an equivalent token/session design, authorization middleware on every protected API operation, rate limiting, and server-enforced unique email registration. Do not use real user credentials or customer data with the current demo.
- **Concurrent ID allocation:** client-side sequential IDs can collide when users create records concurrently. Move ID generation to the backend/database.
- **JSON file database:** JSON Server does not provide relational constraints, transactional multi-collection changes, or managed migrations. Replace it with a database and migration process for production use.
- **End-to-end verification:** add browser-based tests against a running frontend and API; the current Jest suite mostly mocks API requests.
- **Cross-client freshness:** Context updates are local to the current client; there is no server push or automatic live synchronization between clients.
- **Settings reset:** the reset control reports that the operation was not run; it is not a working multi-collection reset workflow.
