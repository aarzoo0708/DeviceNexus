# DeviceNexus

**DeviceNexus** is a full-featured Customer Relationship & Service Operations Management (CRM) web application built for tracking customers, registered devices, repair/service requests, warranty coverage, omnichannel interactions, and scheduled follow-ups. Designed as a clean, responsive dark/light workspace with React, React Router, Context API, Tailwind CSS v4, CSS Modules, Axios, JSON Server, and Jest + React Testing Library.

---

## Key Features

- **Dashboard & Live Metrics:** Overview KPI cards, service request pipeline breakdown, warranty expiry alerts, recent activity feed, and quick actions.
- **Customer & Device Management:** Full customer directory, detailed customer profile views, and device inventory linked to owners and serial numbers.
- **Service Operations:** End-to-end service request tracking with priority/status filters, detail timelines, and status updates.
- **Warranty & Follow-ups:** Automatic warranty status tracking (`Active`, `Expiring Soon`, `Expired`), extensions/claims history, and scheduled follow-up cards/tables with completion & rescheduling.
- **Interactions & Notifications:** Omnichannel interaction logging (`Phone Call`, `WhatsApp`, `Email`, `Service Visit`), global navbar omnisearch, and notification dropdown controls.
- **Theme, Settings & Authentication:** Dark/Light theme persistence, workspace preferences, demo data reset, Sign In / Create Account registration (`/login`), protected routes (`ProtectedRoute`), and Sign Out session handling backed by JSON Server.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19 (JSX), Vite 8, React Router 8 |
| **State Management** | React Context API (`DataContext`, `AuthContext`, `ThemeContext`) |
| **Styling** | Tailwind CSS v4 + CSS Modules (`*.module.css`) + `react-icons` |
| **HTTP Client & Mock API** | Axios (`src/services/api.js`) + JSON Server (`0.17.4`, `frontend/db.json`) |
| **Testing & Linting** | Jest 30 + React Testing Library + `jsdom` + ESLint 10 |

---

## Team Work Division & File Ownership (Phase 3)

> Use this table as the single source of truth for module ownership, shared files, and testing responsibilities. Coordinate before editing shared files (`db.json`, `api.js`, `router.jsx`, `DataContext.jsx`, `package.json`).

| Member | Role | Assigned Modules & Responsibilities | Primary Owned / Assigned Files | Feature Branch |
| --- | --- | --- | --- | --- |
| **Member 1 — Aarzoo** | **Testing Lead & Customers/Profile** | • Configured Jest + React Testing Library + Babel test pipeline<br>• Integrated `Customers` CRUD (`GET`, `POST`, `PUT`, `DELETE`) & `Profile` (`GET`, `PUT`) with JSON Server<br>• Wrote `Customers.test.jsx` & `Profile.test.jsx` (28 tests) and coordinates final test execution | `frontend/jest.config.cjs`, `frontend/jest.setup.cjs`, `frontend/babel.config.cjs`<br>`frontend/src/pages/Customers.jsx`, `AddCustomer.jsx`, `CustomerDetails.jsx`, `Profile.jsx`<br>`frontend/src/components/customers/*`<br>`frontend/src/pages/Customers.test.jsx`, `Profile.test.jsx` | `feature/customers-profile-testing` |
| **Member 2 — Khwaish** | **API Setup Lead & Devices/Interactions/Notifications** | • Set up JSON Server (`0.17.4`), shared `db.json` schema & `src/services/api.js`<br>• Integrated `Devices`, `Interactions` & `Notifications` (`Navbar` + `NotificationDropdown` + deep links) with JSON Server<br>• Writes module tests for `Devices`, `Interactions` & `Notifications` | `frontend/db.json` (structure + `devices`, `interactions`, `notifications`)<br>`frontend/src/services/api.js`<br>`frontend/src/pages/Devices.jsx`, `Interactions.jsx`<br>`frontend/src/components/devices/*`, `interactions/*`, `layout/Navbar.jsx` (notifications), `layout/NotificationDropdown.jsx` | `feature/devices-interactions-notifications` |
| **Member 3 — Lovish** | **Authentication Lead, Service Ops & Optimization** | • Built `Login` (`Sign In` + `Create Account`), `AuthContext`, `ProtectedRoute`, route protection & `Navbar`/`ProfileDropdown` Sign Out<br>• Integrated `ServiceRequests`, `Warranty` & `FollowUps` with JSON Server + preserved `Settings`<br>• Added `useJsonCollection` hook, `ApiErrorBanner`, `React.lazy()` code-splitting & `VITE_API_URL` env support<br>• Wrote Jest tests for `Login`, `ProtectedRoute`, `ServiceRequests`, `Warranty`, `FollowUps` & `Settings` | `frontend/db.json` (`users`, `serviceRequests`, `warranties`, `followUps`)<br>`frontend/src/pages/Login.jsx`, `ServiceRequests.jsx`, `Warranty.jsx`, `FollowUps.jsx`, `Settings.jsx`<br>`frontend/src/contexts/AuthContext.jsx`, `frontend/src/router.jsx`, `frontend/src/hooks/useJsonCollection.js`<br>`frontend/src/components/common/ProtectedRoute/*`, `ApiErrorBanner/*`, `layout/ProfileDropdown.jsx`<br>`frontend/src/components/serviceRequests/*`, `warranty/*`, `followUps/*`<br>`Login.test.jsx`, `ProtectedRoute.test.jsx`, `ServiceRequests.test.jsx`, `Warranty.test.jsx`, `FollowUps.test.jsx`, `Settings.test.jsx` | `feature/member3-tests-and-optimization` |
| **Shared / Core** | **All Members** | • Coordinate changes on shared layout, data context, styles & package config before committing | `frontend/package.json`, `frontend/eslint.config.js`, `frontend/src/main.jsx`, `frontend/src/index.css`, `frontend/src/contexts/DataContext.jsx`, `ThemeContext.jsx`, `frontend/src/pages/Dashboard.jsx`, `frontend/src/components/dashboard/*`, `common/*`, `utils/validation.js`, `data/initialData.js` | PRs into `main` |

---

## Run the Project Locally

Install dependencies once inside `frontend/`:

```sh
cd frontend
npm install
```

Run the **Vite frontend** and **JSON Server mock backend** in two separate terminals:

**Terminal 1 — Frontend (`http://localhost:5173`):**

```sh
cd frontend
npm run dev
```

**Terminal 2 — JSON Server (`http://localhost:3001`):**

```sh
cd frontend
npm run server
```

This runs `"server": "json-server --watch db.json --port 3001 --foreignKeySuffix _id"` from [`frontend/package.json`](frontend/package.json).

> **Why two terminals?** API-connected modules send HTTP requests via Axios (`src/services/api.js`) to `http://localhost:3001`. Keep `npm run server` running alongside `npm run dev` during local development and demos.

### Other Available Commands

Run inside `frontend/`:

- `npm test` — Run the Jest + React Testing Library test suite
- `npm run lint` — Run ESLint checks across `src/`
- `npm run build` — Create the production Vite build
- `npm run preview` — Preview the production build locally

---

## API Setup & Mock Database (`JSON Server`)

- **Base URL:** `http://localhost:3001`
- **JSON Server Version:** `0.17.4` (`"server": "json-server --watch db.json --port 3001 --foreignKeySuffix _id"`)
- **Mock DB file:** [`frontend/db.json`](frontend/db.json)
- **Shared API helper:** [`frontend/src/services/api.js`](frontend/src/services/api.js) (Axios-backed `get`, `post`, `put`, `patch`, `del`, `request` targeting `http://localhost:3001` with standardized HTTP error handling)

### Available Endpoints

All collections are stored in [`frontend/db.json`](frontend/db.json) and exposed via JSON Server:

| Endpoint | Purpose | Supported HTTP Methods |
| --- | --- | --- |
| `/users` | Manage staff/user accounts and roles | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` |
| `/customers` | Manage customer profiles and contact details | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` |
| `/devices` | Manage registered devices, models, statuses, and customer assignments | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` |
| `/interactions` | Manage customer communication logs across channels (`Phone Call`, `WhatsApp`, `Email`, `Service Visit`) | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` |
| `/notifications` | Manage application alerts, unread states, and dismissed notifications | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` |
| `/serviceRequests` | Manage device repair/service tickets and status timelines | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` |
| `/warranties` | Manage warranty plans, expiry dates, and claims | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` |
| `/followUps` | Manage scheduled customer follow-up tasks and completion logs | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` |

### Supported HTTP Methods

JSON Server provides full REST CRUD operations on every top-level resource array in `db.json`:

- `GET /<resource>` — List all records (supports query filters like `?customerId=CUST-001` or `?email=alex.morgan@devicenexus.io`)
- `GET /<resource>/:id` — Fetch a single record by `id`
- `POST /<resource>` — Create a new record (requires `Content-Type: application/json`)
- `PUT /<resource>/:id` — Replace an entire record by `id`
- `PATCH /<resource>/:id` — Partially update fields of a record by `id`
- `DELETE /<resource>/:id` — Delete a record by `id`

### How to Test the Endpoints

**Option 1: Browser or `curl`**

```bash
curl http://localhost:3001/devices
curl http://localhost:3001/interactions
curl http://localhost:3001/notifications
```

**Option 2: PowerShell (`Invoke-RestMethod`)**

```powershell
Invoke-RestMethod http://localhost:3001/devices
Invoke-RestMethod http://localhost:3001/interactions
Invoke-RestMethod http://localhost:3001/notifications
```

**Option 3: Using the Shared API Helper (`frontend/src/services/api.js`)**

```javascript
import { get, post, patch, del } from "./services/api";

const devices = await get("/devices");
const created = await post("/devices", { id: "DEV-1009", name: "Surface Pro 9" });
const updated = await patch("/devices/DEV-1009", { status: "Inactive" });
await del("/devices/DEV-1009");
```

### `db.json` Collections & Team Notes

> **Team Coordination Notes:**
> - **After pulling latest `main`:** Run `cd frontend && npm install` so `axios`, `jest`, and `json-server@0.17.4` (`npm run server`) stay in sync locally.
> - **`json-server@0.17.4` script flag (`--foreignKeySuffix _id`):** Prevents `json-server`'s default `*Id` cascade cleanup from deleting records referencing `customerId` while the `customers` collection in `db.json` is empty.

### Customers API Integration

The Customers page loads its list with `GET /customers` through the shared Axios helper in `frontend/src/services/api.js`. It shows a loading message while the request is in progress, an error message with a Retry button if the request fails, and `No customers found.` when the API successfully returns an empty list. The fetched list is stored in `DataContext` for the current app session so other customer pages continue to use the shared customer state.

The Add Customer form sends valid customer details with `POST /customers`. It uses the ID returned by JSON Server, adds the returned record to `DataContext` only after a successful request, and navigates back to the Customers list. If the request fails, the form stays open and shows the server error.

To edit a customer, open the customer details page and select **Edit Customer**. The existing customer form is reused; valid changes are sent with `PUT /customers/:id` using the customer's existing ID and the full updated record. On success, the returned record replaces the matching customer in `DataContext` and the updated details are shown. If the request fails, an error is displayed, the edit form stays open, and Context is unchanged.

To delete a customer, select **Delete Customer** on the customer details page and confirm the browser prompt. The page sends `DELETE /customers/:id` with the existing customer ID; after success, the customer is removed from `DataContext` and the app returns to the Customers list. If the request fails, an error is shown and the customer remains in Context and on the details page. Canceling the confirmation prompt sends no request.

`frontend/db.json` currently has an empty `customers` collection. The existing demo customer seeds (`CUST-001` through `CUST-005`) remain in `frontend/src/data/initialData.js`, and other database records reference those IDs. The Customers integration does not automatically copy those seed records into the API database; a successful empty GET response is shown as empty.

### Profile API Integration

When the Profile page opens, it fetches the signed-in user's record with `GET /users/:id`, using the existing server ID. It displays the fetched profile fields and shows loading, error, and Retry states. Only complete data for the signed-in user's ID is used, and the GET response does not overwrite AuthContext or the local session. Passwords are excluded from the profile view.

When a signed-in user saves profile changes, `Profile.jsx` sends the updated name, email, role, phone, and department with `PUT /users/:id`, using the existing user ID. Passwords are not included. On success, the returned user updates AuthContext and the local session, the updated profile remains visible, and the page shows its success message. If the request fails, the page shows an error, keeps the form open, and leaves the session unchanged.

### Completed Module API Integrations (`Devices` & `Interactions`)

#### 1. Devices API Integration ([`frontend/src/pages/Devices.jsx`](frontend/src/pages/Devices.jsx))

- **Seeded records:** 8 device records (`DEV-1001` to `DEV-1008`) stored in `devices` inside [`frontend/db.json`](frontend/db.json).
- **Endpoints integrated via [`frontend/src/services/api.js`](frontend/src/services/api.js):**
  - `GET /devices` — Fetch registered devices on mount with `AbortController` cleanup.
  - `POST /devices` — Register a new device and persist it to `db.json`.
  - `PUT /devices/:id` — Update full device details (`EditDeviceModal`).
  - `PATCH /devices/:id` — Update device status (e.g., marking `{ status: "Retired" }` when active service requests exist).
  - `DELETE /devices/:id` — Delete a device permanently when no active service requests exist.
- **Resilience & state handling:**
  - Displays a loading state while fetching, retryable inline error alerts (`Retry` button) on request failures, and API persistence across reloads.
  - Uses collision-safe ID generation (`getNextDeviceId`, computing `max(DEV-xxxx) + 1` from existing IDs) and mirrors successful mutations to `DataContext` actions (`addDevice`, `updateDevice`, `retireDevice`, `deleteDevice`) so un-migrated modules remain synchronized.

#### 2. Interactions API Integration ([`frontend/src/pages/Interactions.jsx`](frontend/src/pages/Interactions.jsx))

- **Seeded records:** 8 interaction records (`INT-1001` to `INT-1008`) stored in `interactions` inside [`frontend/db.json`](frontend/db.json).
- **Endpoints integrated via [`frontend/src/services/api.js`](frontend/src/services/api.js):**
  - `GET /interactions` — Fetch interaction logs on mount with `AbortController` cleanup.
  - `POST /interactions` — Create and persist new interaction logs (`LogInteractionModal`), mirroring created records to `data.actions.addInteraction()`.
  - *(Note: Edit and Delete operations are not implemented in the Interactions module.)*
- **Resilience, ID generation & verification:**
  - Includes a loading state (`Loading interactions...`), retryable error handling (`Retry` button), and `AbortController` request cancellation on unmount.
  - Uses collision-safe ID generation (`getNextInteractionId`, generating `INT-1009` onwards based on existing records).
  - Verified `GET /interactions`, `POST /interactions`, and persistence across page refresh against `http://localhost:3001/interactions`.

| Collection | Purpose | Primary Owner |
| --- | --- | --- |
| `users` | Demo staff accounts for classroom login demonstration | Member 3 (Lovish) |
| `customers` | Customer profiles and contact details | Member 1 (Aarzoo) |
| `devices` | Registered devices, models, serial numbers & status | Member 2 (Khwaish) |
| `interactions` | Customer communication logs across channels | Member 2 (Khwaish) |
| `notifications` | Application alerts and unread/dismissed states | Member 2 (Khwaish) |
| `serviceRequests` | Device repair/service tickets & status timelines | Member 3 (Lovish) |
| `warranties` | Warranty plans, expiry dates & claim history | Member 3 (Lovish) |
| `followUps` | Scheduled follow-up callbacks & completion logs | Member 3 (Lovish) |

> **Academic Demo Note:** JSON Server is a mock REST API for classroom demonstration. Demo login and registration against `/users` in `db.json` are not production-grade JWT authentication—do not store real passwords.

---

## Authentication & Demo User Credentials

All routes except `/login` are wrapped in `ProtectedRoute` (`frontend/src/components/common/ProtectedRoute/ProtectedRoute.jsx`). Unauthenticated users are redirected to `/login`, where they can either **Sign In** with an existing account or **Create Account** (saved to `db.json` via `POST /users`). Active sessions persist in `localStorage` (`devicenexus_user`) across page reloads until **Sign Out**.

### Pre-seeded Demo Accounts

All seeded staff profiles in `frontend/db.json` share the demo password **`demo123`**:

| Name | Role | Email | Demo Password |
| --- | --- | --- | --- |
| Alex Morgan | Service Manager | `alex.morgan@devicenexus.io` | `demo123` |
| Sameer Verma | Senior Technician | `sameer.verma@devicenexus.io` | `demo123` |
| Aman Gupta | Display Specialist | `aman.gupta@devicenexus.io` | `demo123` |
| Priya Nair | Support Executive | `priya.nair@devicenexus.io` | `demo123` |

---

## Start Reading Here (Codebase Walkthrough)

Read these files in order to understand the app quickly:

1. `frontend/src/main.jsx` — Starts React and connects `ThemeProvider`, `DataProvider`, `AuthProvider`, and `RouterProvider`.
2. `frontend/src/router.jsx` — Lists every URL route and its page.
3. `frontend/src/components/layout/AppLayout.jsx` — Renders the sidebar, navbar, and active page (`<Outlet />`).
4. `frontend/src/pages/Customers.jsx` — Clean example of a complete list page.
5. `frontend/src/pages/AddCustomer.jsx` — Shows form state, validation, and saving.
6. `frontend/src/contexts/DataContext.jsx` — Manages shared business records and `localStorage` persistence.
7. `frontend/src/services/api.js` — Shared Axios HTTP helper for JSON Server CRUD operations.

There is one entry point (`main.jsx`). Pages are loaded through `router.jsx`.

---

## Where to Find Things

| Want to change... | Look in... |
| --- | --- |
| A page's display, search, filters, or modal state | `frontend/src/pages/` |
| Customer form or customer table columns | `frontend/src/components/customers/` |
| Device forms and details | `frontend/src/components/devices/` |
| Service forms, statuses, and table columns | `frontend/src/components/serviceRequests/` |
| Warranty forms, date calculations, and table columns | `frontend/src/components/warranty/` |
| Interaction forms and details | `frontend/src/components/interactions/` |
| Follow-up forms, details, and filters | `frontend/src/components/followUps/` |
| Dashboard widgets | `frontend/src/components/dashboard/` |
| Shared buttons, badges, cards, tables, and search | `frontend/src/components/common/` |
| Sidebar and navbar layout | `frontend/src/components/layout/` |
| Colors, spacing defaults, and shared form styles | `frontend/src/index.css` |
| Shared business state and `localStorage` actions | `frontend/src/contexts/DataContext.jsx` |
| Shared Regex and length checks | `frontend/src/utils/validation.js` |
| Initial demo seed records | `frontend/src/data/initialData.js` |
| Shared API helper (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) | `frontend/src/services/api.js` |
| Shared JSON collection fetch/retry hook | `frontend/src/hooks/useJsonCollection.js` |
| JSON Server mock database collections | `frontend/db.json` |
| Theme preference (`Dark` / `Light`) | `frontend/src/contexts/ThemeContext.jsx` |
| Demo user session and profile | `frontend/src/contexts/AuthContext.jsx` |
| Jest configuration and module tests | `frontend/jest.config.cjs`, `frontend/src/pages/*.test.jsx` |

---

## How Data & API Flow Works

### Current Context + `localStorage` Flow (Example: Adding a Customer)

1. `AddCustomer.jsx` keeps typed values in `useState`.
2. `CustomerForm.jsx` displays the fields and calls the supplied handlers.
3. The page checks required values and calls `data.actions.addCustomer(newCustomer)`.
4. `DataContext.jsx` updates shared state and saves changes to `localStorage`.
5. Pages reading `useAppData()` display the updated records.

- **`useState`**: Temporary page state (search text, form values, open dialogs).
- **`React Context` (`DataContext`)**: Shares business records across pages and components.
- **`AuthContext` & `ThemeContext`**: Manage the active demo user and theme preference.
- **`localStorage`**: Preserves state across browser refreshes while modules are being migrated to JSON Server.

### Phase 3 API Flow (JSON Server Integration)

```text
React Page / Context → src/services/api.js (Axios) → JSON Server (http://localhost:3001) → frontend/db.json
```

Every API-connected page handles **loading**, **success**, **empty**, and **error** states (with retry where appropriate).

---

## Small Shared CSS Classes

Repeated Tailwind declarations are named in `frontend/src/index.css`:

- `panel` — Standard card surface, border, and rounded corners.
- `form-control` — Standard input/select/textarea style.
- `field-label` — Standard label style.
- `modal-backdrop` — Full-screen dialog background and placement.
- `ui-clickable` — Hover/focus feedback for clickable rows and cards.

Pages still use Tailwind for their own grids, padding, gaps, and responsive layout. Keep global defaults inside `@layer base`; an unlayered universal padding reset can override Tailwind spacing.

---

## Dashboard Shortcuts

These URLs open a filtered view or a specific detail dialog directly:

- `/service-requests?status=Resolved`
- `/service-requests?request=REQ-1024`
- `/warranty?policy=WAR-501`
- `/interactions?interaction=INT-1001`
- `/follow-ups?followUp=FLP-201`

---

## Editing Safely & Team Guidelines

- **Preserve existing UI & features:** Do not redesign existing layouts or remove working features while migrating modules to JSON Server.
- **Reuse shared UI & styles:** Reuse `components/common/` and `index.css` classes instead of duplicating long class strings.
- **Keep IDs & relationships consistent:** Maintain record ID formats (`CUST-*`, `DEV-*`, `REQ-*`, `WAR-*`, `INT-*`, `FLP-*`) across `initialData.js` and `db.json`.
- **Theme & Reset:** Dark Mode is the default; saved preferences are respected. **Reset Demo Data** is available in **Settings**.
- **Verify before PR/Merge:** Always run `npm test`, `npm run lint`, and `npm run build` in `frontend/`, and verify affected flows in the browser before opening a PR into `main`.

---

## Project Folder Structure

```text
DeviceNexus/
├── README.md
└── frontend/
    ├── db.json
    ├── eslint.config.js
    ├── index.html
    ├── jest.config.cjs
    ├── jest.setup.cjs
    ├── babel.config.cjs
    ├── package.json
    ├── vite.config.js
    ├── public/
    │   └── favicon.svg
    └── src/
        ├── main.jsx
        ├── router.jsx
        ├── index.css
        ├── services/
        │   └── api.js                  # Shared Axios client for JSON Server
        ├── contexts/
        │   ├── AuthContext.jsx         # Demo login, registration, session & logout
        │   ├── DataContext.jsx         # Shared CRM collections & localStorage sync
        │   └── ThemeContext.jsx        # Dark / Light theme state
        ├── data/
        │   └── initialData.js          # Initial CRM seed data
        ├── hooks/
        │   └── useJsonCollection.js    # Shared JSON Server fetch/loading/retry hook
        ├── utils/
        │   ├── dateFormat.js           # Shared date/timestamp formatting helpers
        │   └── validation.js           # Shared form validation helpers
        ├── components/
        │   ├── common/                 # Reusable UI (Button, Badge, Card, DataTable, ApiErrorBanner, ProtectedRoute, etc.)
        │   ├── layout/                 # AppLayout, Sidebar, Navbar, ProfileDropdown, NotificationDropdown
        │   ├── dashboard/              # StatCard, ServicePipeline, WarrantyAlert, RecentActivity, QuickActions
        │   ├── customers/              # Customer forms & table configs
        │   ├── devices/                # Device modals
        │   ├── serviceRequests/        # Service request filters, modals & table config
        │   ├── warranty/               # Warranty filters, modals & table config
        │   ├── interactions/           # Interaction modals
        │   └── followUps/              # Follow-up filters & modals
        └── pages/
            ├── Login.jsx / Login.test.jsx
            ├── Dashboard.jsx
            ├── Customers.jsx / AddCustomer.jsx / CustomerDetails.jsx / Customers.test.jsx
            ├── Devices.jsx
            ├── ServiceRequests.jsx / ServiceRequests.test.jsx
            ├── Warranty.jsx / Warranty.test.jsx
            ├── Interactions.jsx
            ├── FollowUps.jsx / FollowUps.test.jsx
            ├── Settings.jsx / Settings.test.jsx
            ├── Profile.jsx / Profile.test.jsx
            └── NotFound.jsx
```

---

## Viva Feature Segregation Guide (Who Explains What)

Use this summary during the individual & team viva so each member clearly explains their own implementation:

### 1. Member 1 — Aarzoo (Customers, Profile & Testing Infrastructure)
- **What she built:** Configured Jest + React Testing Library + Babel + `jsdom` (`jest.config.cjs`, `jest.setup.cjs`, `babel.config.cjs`), removed Redux in favor of `DataContext`, integrated `Customers.jsx` / `AddCustomer.jsx` / `CustomerDetails.jsx` (`GET`, `POST`, `PUT`, `DELETE` on `/customers`) and `Profile.jsx` (`GET`, `PUT` on `/users`), and authored `Customers.test.jsx` + `Profile.test.jsx` (**28 passing tests**).
- **Viva talking points:** Controlled form validation (`validation.js`), syncing `DataContext` with JSON Server, handling numeric/string IDs, and writing ESM Jest tests with `jest.unstable_mockModule`.

### 2. Member 2 — Khwaish (JSON Server, API Helper, Devices, Interactions & Notifications)
- **What she built:** Configured `json-server@0.17.4` (`db.json`, `npm run server`), created the shared API client (`src/services/api.js`), seeded `devices`, `interactions`, and `notifications` in `db.json`, integrated `Devices.jsx` (`GET`, `POST`, `PUT`, `PATCH`, `DELETE` + active-request retire guard), `Interactions.jsx` (`GET`, `POST`), and `Navbar.jsx` / `NotificationDropdown.jsx` (`GET`, `PATCH` mark-as-read, `DELETE` dismiss + deep links into `CustomerDetails`, `Devices`, `ServiceRequests`, and `Warranty`).
- **Viva talking points:** REST CRUD verbs (`PUT` vs `PATCH` vs `DELETE`), `AbortController` cleanup, collision-safe ID generation, and notification deep-linking via URL search params.

### 3. Member 3 — Lovish (Auth, Protected Routes, Service Ops, Warranty, Follow-ups, Optimization & Tests)
- **What he built:**
  - **Authentication & Routing:** Built `Login.jsx` (Sign In + Create Account tabs with validation & collapsible quick team sign-in), updated `AuthContext.jsx` (`login`, `register`, `logout`, `localStorage` session persistence), built `ProtectedRoute.jsx`, protected all CRM routes in `router.jsx`, and connected `Navbar`/`ProfileDropdown` Sign Out redirect.
  - **Assigned Modules & Shared Helpers:** Built `useJsonCollection.js` + `ApiErrorBanner.jsx`, integrated `ServiceRequests.jsx` (`GET`, `POST`, `PATCH` status & timeline), `Warranty.jsx` (`GET`, `POST`, `PATCH` 1-year extension + dynamic status calculation), and `FollowUps.jsx` (`GET`, `POST`, `PATCH` complete & reschedule), while preserving `Settings.jsx` (Dark/Light/System theme & preferences).
  - **Production Optimization & Tests:** Added `React.lazy()` + `<Suspense>` route code-splitting in `router.jsx` (reducing main JS chunk from 583 kB to 248 kB), added `VITE_API_URL` support in `api.js`, upgraded `api.js` internally to Axios, consolidated `README.md`, and wrote **15 Jest tests** across `Login.test.jsx`, `ProtectedRoute.test.jsx`, `ServiceRequests.test.jsx`, `Warranty.test.jsx`, `FollowUps.test.jsx`, and `Settings.test.jsx`.
- **Viva talking points:** How `ProtectedRoute` guards private routes, why `localStorage` persists demo sessions across refreshes alongside JSON Server, how `useJsonCollection` handles loading/error/retry/abort cleanly, and how `React.lazy()` + `<Suspense>` splits route bundles.

---

## Phase 3 Progress & Remaining Checklist

### Completed

- **Member 1 (Aarzoo):** Jest/RTL setup, `Customers` & `Profile` JSON Server integrations, and 28 passing tests (`Customers.test.jsx`, `Profile.test.jsx`).
- **Member 2 (Khwaish):** JSON Server setup, `api.js`, and `Devices`, `Interactions` & `Notifications` (with deep links) JSON Server integrations (`a94136b`).
- **Member 3 (Lovish):** Auth (`Login`, `AuthContext`, `ProtectedRoute`, Sign Out), `ServiceRequests`, `Warranty`, `FollowUps`, `Settings` preserved, `useJsonCollection` + `ApiErrorBanner`, `React.lazy()` code splitting, `VITE_API_URL`, Axios helper, unified `README.md`, and 15 Jest tests across 6 test files.

### Remaining Before Final Evaluation

| Owner | Remaining Tasks |
| --- | --- |
| **Member 2 — Khwaish** | • Add Jest + RTL tests for `Devices`, `Interactions`, and `Notifications` (minimum 2 tests each = 6+ tests, including API error/retry checks) |
| **Member 1 — Aarzoo + All** | • Seed sample `customers` records in `frontend/db.json` so live demo starts with populated customer data<br>• Clean the 2 remaining `react-hooks/set-state-in-effect` warnings in `Customers.jsx` and `Profile.jsx`<br>• Run complete final checks (`npm test`, `npm run lint -- --max-warnings=0`, `npm run build`), deploy frontend build (`VITE_API_URL`), and finalize viva walkthrough |
