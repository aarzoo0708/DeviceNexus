# DeviceNexus Mock API Documentation

This document describes the local JSON Server REST API used for DeviceNexus Phase 3 development.

## Base URL

```text
http://localhost:3001
```

## Available Endpoints

All collections are stored in [`db.json`](./db.json).

| Endpoint | Purpose | Supported HTTP Methods |
| --- | --- | --- |
| `/users` | Manage staff/user accounts and roles | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` |
| `/customers` | Manage customer profiles and contact details | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` |
| `/devices` | Manage registered devices, models, statuses, and customer assignments | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` |
| `/interactions` | Manage customer communication logs across channels (Phone Call, WhatsApp, Email, Service Visit) | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` |
| `/notifications` | Manage application alerts, unread states, and dismissed notifications | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` |
| `/serviceRequests` | Manage device repair/service tickets and status timelines | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` |
| `/warranties` | Manage warranty plans, expiry dates, and claims | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` |
| `/followUps` | Manage scheduled customer follow-up tasks and completion logs | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` |

## Supported HTTP Methods

JSON Server provides full REST CRUD operations on every top-level resource array in `db.json`:

- `GET /<resource>` — List all records (supports query filters like `?customerId=CUST-001` or `?_sort=id&_order=desc`)
- `GET /<resource>/:id` — Fetch a single record by `id`
- `POST /<resource>` — Create a new record (requires `Content-Type: application/json`)
- `PUT /<resource>/:id` — Replace an entire record by `id`
- `PATCH /<resource>/:id` — Partially update fields of a record by `id`
- `DELETE /<resource>/:id` — Delete a record by `id`

## How to Start the JSON Server

From the `frontend` directory, run:

```bash
npm run server
```

This executes:

```bash
json-server db.json --port 3001
```

Keep this terminal running alongside `npm run dev` during local development.

## How to Test the Endpoints

### Option 1: Browser or `curl`

Verify the primary Member 2 endpoints return HTTP `200 OK` and a JSON array (`[]` initially):

```bash
curl http://localhost:3001/devices
curl http://localhost:3001/interactions
curl http://localhost:3001/notifications
```

### Option 2: PowerShell (`Invoke-RestMethod`)

```powershell
Invoke-RestMethod http://localhost:3001/devices
Invoke-RestMethod http://localhost:3001/interactions
Invoke-RestMethod http://localhost:3001/notifications
```

### Option 3: Using the Shared API Helper (`src/services/api.js`)

```javascript
import { get, post, patch, del } from "./services/api";

const devices = await get("/devices");
const created = await post("/devices", { id: "DEV-1009", name: "Surface Pro 9" });
const updated = await patch("/devices/DEV-1009", { status: "Inactive" });
await del("/devices/DEV-1009");
```
