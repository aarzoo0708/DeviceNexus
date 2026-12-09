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
| **Member 1 — Aarzoo** | **Testing Lead** | • Configure Jest + React Testing Library + shared test setup<br>• Integrate `Customers` CRUD & `Profile` with JSON Server<br>• Execute & verify full test suite (min 2 tests/module) | `frontend/jest.config.cjs`, `frontend/jest.setup.cjs`, `frontend/babel.config.cjs`<br>`frontend/src/pages/Customers.jsx`, `AddCustomer.jsx`, `CustomerDetails.jsx`, `Profile.jsx`<br>`frontend/src/components/customers/*`<br>`frontend/src/pages/Customers.test.jsx`, `Profile.test.jsx` | `feature/customers-profile-testing` |
| **Member 2 — Khwaish** | **API Setup Lead** | • Set up JSON Server, shared `db.json` schema & API docs<br>• Maintain shared Axios API helper (`src/services/api.js`)<br>• Integrate `Devices`, `Interactions` & `Notifications` with JSON Server + write module tests | `frontend/db.json` (structure + `devices`, `interactions`, `notifications`)<br>`frontend/src/services/api.js`<br>`frontend/src/pages/Devices.jsx`, `Interactions.jsx`<br>`frontend/src/components/devices/*`, `interactions/*`, `NotificationDropdown.jsx` | `feature/devices-interactions-notifications` |
| **Member 3 — Lovish** | **Authentication Lead** | • Build `Login` page (`Sign In` + `Create Account` registration), update `AuthContext` (`user`, `loading`, `login()`, `register()`, `logout()`), `ProtectedRoute`, `router.jsx`, & `Navbar`/`ProfileDropdown` logout<br>• Integrate `ServiceRequests`, `Warranty` & `FollowUps` with JSON Server + preserve `Settings`<br>• Write Auth, ProtectedRoute & assigned module tests | `frontend/db.json` (`users`, `serviceRequests`, `warranties`, `followUps`)<br>`frontend/src/pages/Login.jsx`, `ServiceRequests.jsx`, `Warranty.jsx`, `FollowUps.jsx`, `Settings.jsx`<br>`frontend/src/contexts/AuthContext.jsx`, `frontend/src/router.jsx`, `frontend/src/hooks/useJsonCollection.js`<br>`frontend/src/components/common/ProtectedRoute/ProtectedRoute.jsx`, `ApiErrorBanner/ApiErrorBanner.jsx`, `layout/Navbar.jsx`, `ProfileDropdown.jsx`<br>`frontend/src/components/serviceRequests/*`, `warranty/*`, `followUps/*` | `feature/service-warranty-followups` |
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
            ├── Login.jsx               # Public Sign In & Create Account page
            ├── Dashboard.jsx
            ├── Customers.jsx / AddCustomer.jsx / CustomerDetails.jsx / Customers.test.jsx
            ├── Devices.jsx
            ├── ServiceRequests.jsx
            ├── Warranty.jsx
            ├── Interactions.jsx
            ├── FollowUps.jsx
            ├── Settings.jsx
            ├── Profile.jsx / Profile.test.jsx
            └── NotFound.jsx
```

---

## Phase 3 Progress & Next 2 Days Plan

### Completed (Day 1 + Day 2 Integrations)

- **Member 1 (Aarzoo):**
  - **Day 1:** Jest + React Testing Library setup (`jest.config.cjs`, `jest.setup.cjs`, `babel.config.cjs`).
  - **Day 2:** Connected `Customers` (`GET`, `POST`, `PUT`, `DELETE`) and `Profile` (`GET`, `PUT`) to JSON Server (`/customers`, `/users`), and expanded `Customers.test.jsx` + `Profile.test.jsx` (28 passing tests).
- **Member 2 (Khwaish):**
  - **Day 1:** JSON Server (`0.17.4`) setup, `db.json` base schema, `src/services/api.js` helper, and API endpoint documentation.
  - **Day 2 (Devices & Interactions):** Seeded `devices` (`DEV-1001`–`DEV-1008`) and `interactions` (`INT-1001`–`INT-1008`) in `db.json`; integrated `Devices.jsx` (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) and `Interactions.jsx` (`GET`, `POST`) with loading states, retryable error handling, `AbortController`, collision-safe IDs, and `DataContext` mirroring.
- **Member 3 (Lovish):**
  - **Day 1 & Auth:** Consolidated root `README.md`, fixed ESLint Jest globals, upgraded `api.js` internally to **Axios**, seeded `db.json` (`users`, `serviceRequests`, `warranties`, `followUps`), and implemented `Login.jsx` (Sign In + Create Account), `AuthContext.jsx`, `ProtectedRoute.jsx`, `router.jsx` route protection, and `Navbar`/`ProfileDropdown` Sign Out redirect.
  - **Day 2 (Service Requests, Warranty & Follow-ups):** Integrated `ServiceRequests.jsx` (`GET`, `POST`, `PATCH`), `Warranty.jsx` (`GET`, `POST`, `PATCH`), and `FollowUps.jsx` (`GET`, `POST`, `PATCH`) with JSON Server using `useJsonCollection` + `ApiErrorBanner` (loading, empty, error & retry states) while preserving `Settings.jsx` behavior.

### Final Stage — Remaining Work & 3-Session Completion Flow (Rubric-Aligned)

To cover all **FEE-II Project Evaluation-III (40 Marks)** rubrics cleanly (UI/ES6+, React Architecture, REST APIs, Jest Testing, Production Optimizations, Deployment, and Viva), complete the final stage in **3 coordinated work sessions** (one per member, each merging via feature branch/PR into `main`):

#### Session-by-Session Execution Flow

| Session | Owner | Exact Tasks & Rubric Target | Suggested Commit / PR Flow |
| --- | --- | --- | --- |
| **Session 1** | **Member 2 — Khwaish** | • Seed `notifications` in `frontend/db.json` and connect `Navbar.jsx` / `NotificationDropdown.jsx` to `/notifications` (`GET`, `PATCH` mark-as-read, `DELETE` dismiss) *(Rubric 2.3)*<br>• Add Jest + RTL tests for `Devices`, `Interactions`, and `Notifications` (min 2 tests each = 6+ tests, including API failure/retry checks) *(Rubric 2.4)* | Branch `feature/notifications-and-tests` → `npm test` & `npm run build` → PR/merge to `main` |
| **Session 2** | **Member 3 — Lovish** | • Add `React.lazy()` + `<Suspense>` route code-splitting in `frontend/src/router.jsx` to reduce initial bundle size *(Rubric 2.4: lazy loading & code splitting)*<br>• Support `import.meta.env.VITE_API_URL \|\| "http://localhost:3001"` in `frontend/src/services/api.js` for deployment readiness *(Rubric 2.4: deployment)*<br>• Add Jest + RTL tests for `Login`, `ProtectedRoute`, `ServiceRequests`, `Warranty`, `FollowUps`, and `Settings` (min 2 tests each = 12+ tests) *(Rubric 2.4)* | Pull `main` → branch `feature/member3-tests-and-optimization` → `npm test`, `npm run lint`, `npm run build` → PR/merge to `main` |
| **Session 3** | **Member 1 — Aarzoo (Lead) + All Members** | • Ensure `customers` in `frontend/db.json` has seeded demo records so live demo & `npm run server` start with rich data *(Rubric 1: smooth demo)*<br>• Clean the 2 remaining `react-hooks/set-state-in-effect` warnings in `Customers.jsx` and `Profile.jsx` *(Rubric 2.4: code quality)*<br>• Run complete verification (`npm test`, `npm run lint -- --max-warnings=0`, `npm run build`) across all 11 modules (22+ minimum tests)<br>• Deploy frontend build (e.g., Vercel/Netlify) and verify end-to-end demo + individual viva prep *(Rubric 2.4 & 2.5)* | Pull `main` → branch `feature/final-integration-polish` → full verify → merge to `main` → deploy & viva ready |

#### Quick Member Checklist Before Final Viva

- **Aarzoo (Member 1):** Customers CRUD + Profile APIs, Jest setup & test suite run, final integration & clean `eslint` warnings.
- **Khwaish (Member 2):** `db.json` + `api.js` + `Devices`, `Interactions`, `Notifications` APIs & their Jest tests.
- **Lovish (Member 3):** `Login` + `AuthContext` + `ProtectedRoute`, `ServiceRequests`, `Warranty`, `FollowUps`, `Settings`, `React.lazy()` optimization & Member 3 Jest tests.
- **All Members:** Be ready to explain every line of your own assigned modules in individual viva without relying on notes.
