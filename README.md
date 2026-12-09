# DeviceNexus

**DeviceNexus** is a full-featured Customer Relationship & Service Operations Management (CRM) web application built for tracking customers, registered devices, repair/service requests, warranty coverage, omnichannel interactions, and scheduled follow-ups. Designed as a clean, responsive dark/light workspace with React, React Router, Context API, Tailwind CSS v4, CSS Modules, Axios, JSON Server, and Jest + React Testing Library.

---

## Key Features

- **Dashboard & Live Metrics:** Overview KPI cards, service request pipeline breakdown, warranty expiry alerts, recent activity feed, and quick actions.
- **Customer & Device Management:** Full customer directory, detailed customer profile views, and device inventory linked to owners and serial numbers.
- **Service Operations:** End-to-end service request tracking with priority/status filters, detail timelines, and status updates.
- **Warranty & Follow-ups:** Automatic warranty status tracking (`Active`, `Expiring Soon`, `Expired`), extensions/claims history, and scheduled follow-up cards/tables with completion & rescheduling.
- **Interactions & Notifications:** Omnichannel interaction logging (`Phone Call`, `WhatsApp`, `Email`, `Service Visit`), global navbar omnisearch, and notification dropdown controls.
- **Theme, Settings & Demo Auth:** Dark/Light theme persistence, workspace preferences, demo data reset, and classroom-demo authentication workflow backed by JSON Server.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19 (JSX), Vite 8, React Router 8 |
| **State Management** | React Context API (`DataContext`, `AuthContext`, `ThemeContext`) |
| **Styling** | Tailwind CSS v4 + CSS Modules (`*.module.css`) + `react-icons` |
| **HTTP Client & Mock API** | Axios (`src/services/api.js`) + JSON Server (`^1.0.0-beta.15`, `frontend/db.json`) |
| **Testing & Linting** | Jest 30 + React Testing Library + `jsdom` + ESLint 10 |

---

## Team Work Division & File Ownership (Phase 3)

> Use this table as the single source of truth for module ownership, shared files, and testing responsibilities. Coordinate before editing shared files (`db.json`, `api.js`, `router.jsx`, `DataContext.jsx`, `package.json`).

| Member | Role | Assigned Modules & Responsibilities | Primary Owned / Assigned Files | Feature Branch |
| --- | --- | --- | --- | --- |
| **Member 1 — Aarzoo** | **Testing Lead** | • Configure Jest + React Testing Library + shared test setup<br>• Integrate `Customers` CRUD & `Profile` with JSON Server<br>• Execute & verify full test suite (min 2 tests/module) | `frontend/jest.config.cjs`, `frontend/jest.setup.cjs`, `frontend/babel.config.cjs`<br>`frontend/src/pages/Customers.jsx`, `AddCustomer.jsx`, `CustomerDetails.jsx`, `Profile.jsx`<br>`frontend/src/components/customers/*`<br>`frontend/src/pages/Customers.test.jsx`, `Profile.test.jsx` | `feature/customers-profile-testing` |
| **Member 2 — Khwaish** | **API Setup Lead** | • Set up JSON Server, shared `db.json` schema & `API_DOCUMENTATION.md`<br>• Maintain shared Axios API helper (`src/services/api.js`)<br>• Integrate `Devices`, `Interactions` & `Notifications` with JSON Server + write module tests | `frontend/db.json` (structure + `devices`, `interactions`, `notifications`)<br>`frontend/src/services/api.js`, `frontend/API_DOCUMENTATION.md`<br>`frontend/src/pages/Devices.jsx`, `Interactions.jsx`<br>`frontend/src/components/devices/*`, `interactions/*`, `NotificationDropdown.jsx` | `feature/devices-interactions-notifications` |
| **Member 3 — Lovish** | **Authentication Lead** | • Build `Login` page, update `AuthContext` (`user`, `loading`, `login()`, `logout()`), `ProtectedRoute`, `router.jsx`, & `Navbar`/`ProfileDropdown` logout<br>• Integrate `ServiceRequests`, `Warranty` & `FollowUps` with JSON Server + preserve `Settings`<br>• Write Auth, ProtectedRoute & assigned module tests | `frontend/db.json` (`users`, `serviceRequests`, `warranties`, `followUps`)<br>`frontend/src/pages/Login.jsx`, `ServiceRequests.jsx`, `Warranty.jsx`, `FollowUps.jsx`, `Settings.jsx`<br>`frontend/src/contexts/AuthContext.jsx`, `frontend/src/router.jsx`<br>`frontend/src/components/common/ProtectedRoute/*`, `layout/Navbar.jsx`, `ProfileDropdown.jsx`<br>`frontend/src/components/serviceRequests/*`, `warranty/*`, `followUps/*` | `feature/service-warranty-followups-auth` |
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
- **Mock DB file:** [`frontend/db.json`](frontend/db.json)
- **Shared API helper:** [`frontend/src/services/api.js`](frontend/src/services/api.js) (Axios-backed `get`, `post`, `put`, `patch`, `del`, `request` with standardized HTTP error handling)
- **Endpoint reference:** See [`frontend/API_DOCUMENTATION.md`](frontend/API_DOCUMENTATION.md) for all endpoints and examples.

### `db.json` Collections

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

> **Academic Demo Note:** JSON Server is a mock REST API for classroom demonstration. Demo login against `/users` in `db.json` is not production-grade JWT authentication—do not store real passwords.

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
| API endpoint and JSON Server documentation | `frontend/API_DOCUMENTATION.md` |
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
