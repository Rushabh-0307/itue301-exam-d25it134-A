# SwiftParcel – Courier Booking & Tracking System

**Repository:** `itue301-exam-d25it134-A` (ITUE301 AWDF End-Sem Practical)

A full-stack courier booking and parcel tracking application with role-based JWT authentication, MongoDB persistence, server-side pricing and status progression rules, `node-cache` hub caching, and asynchronous `EventEmitter` notifications.

## Technology Stack

- **Frontend:** React, Vite, React Router DOM, Context API (`AuthContext`), `useState` / `useEffect`
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT (`jsonwebtoken`), `bcrypt`, `node-cache`, Node.js `EventEmitter`

## Project Folder Structure

```text
itue301-exam-d25it134-A/
├── backend/
│   ├── src/
│   │   ├── config/        # MongoDB connection, hub seeder, node-cache instance
│   │   ├── events/        # Shared EventEmitter (parcelEvents.js)
│   │   ├── listeners/     # Async SMS notification listener
│   │   ├── middleware/    # requestLogger, authGuard, authorize, validateParcel, errorHandler
│   │   ├── models/        # Customer, Hub, Parcel Mongoose schemas
│   │   ├── routes/        # authRoutes, hubRoutes, parcelRoutes
│   │   └── server.js      # Express app entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/    # NavBar, ParcelCard, ProtectedRoute
│   │   ├── context/       # AuthContext
│   │   ├── pages/         # LoginPage, BookParcelPage, MyParcelsPage, AgentPanel
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── .env.example
├── .gitignore
└── README.md
```

## Setup & Run Instructions

### 1. MongoDB Setup
- Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017/swiftparcel` (or set a custom `MONGO_URI`).
- On first startup, the backend automatically seeds 3 hubs (including 1 non-operational hub).

### 2. Environment Configuration (`.env`)
Copy `.env.example` into `backend/.env` and `frontend/.env` (both `.env` files are ignored by `.gitignore`):
- `backend/.env`:
  - `PORT=5000`
  - `MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel`
  - `JWT_SECRET=<your_secret>`
  - `JWT_EXPIRES_IN=1h`
  - `CLIENT_URL=http://localhost:5173`
- `frontend/.env`:
  - `VITE_API_URL=http://localhost:5000`

### 3. Backend Installation & Run
```bash
cd backend
npm install
npm run dev   # or npm start
```

### 4. Frontend Installation & Run
```bash
cd frontend
npm install
npm run dev
```


## Task 2 – Lazy Loading Performance Evidence

Measured using `npm run build` (`vite build` v8.4.2) in `frontend/`:

| Build Mode | Main JS Bundle | Separate `AgentPanel` Chunk |
| --- | --- | --- |
| Before Lazy Loading (static import) | `dist/assets/index-C7P60i12.js` — `266.11 kB` (`gzip: 84.29 kB`) | None (bundled in main JS) |
| After Lazy Loading (`React.lazy` + `Suspense`) | `dist/assets/index-Dut8goxL.js` — `267.79 kB` (`gzip: 84.94 kB`) | `dist/assets/AgentPanel-DWLh67n9.js` — `0.28 kB` (`gzip: 0.22 kB`) |

- `AgentPanel` is split into its own chunk (`AgentPanel-DWLh67n9.js`) and is only fetched on demand when an `agent` user navigates to `/agent`, showing `"Loading agent tools..."` via `Suspense` while loading.


## Task 3 – Express REST API, Middleware & JWT Authentication

### API Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Register a new `customer` using `bcrypt` password hashing and return a 1h JWT |
| `POST` | `/api/v1/auth/login` | Public | Verify credentials and return a 1h JWT (`id`, `role`) |
| `GET` | `/api/v1/hubs` | Public | List available courier hubs |
| `PATCH` | `/api/v1/hubs/:id` | Agent (`authGuard`, `authorize('agent')`) | Update hub details |
| `POST` | `/api/v1/parcels` | Authenticated (`authGuard`, `validateParcel`) | Book a new parcel |
| `GET` | `/api/v1/parcels/my` | Authenticated (`authGuard`) | Fetch parcels belonging to the logged-in user |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner (`authGuard`) | Cancel a `booked` parcel |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent (`authGuard`, `authorize('agent')`) | Update parcel delivery status |

### Authentication & Middleware Pipeline

- **Pipeline Order**: `requestLogger` → `express.json()` → routes → `404` handler → global error handler.
- **`requestLogger`**: Uses `res.on('finish')` to log HTTP method, endpoint, final status code, and response time in milliseconds.
- **`authGuard`**: Verifies `Authorization: Bearer <token>` JWT (1-hour expiry) and attaches `req.user`.
- **`authorize(...roles)`**: Enforces role-based access control (`403` on unauthorized roles).
- **`validateParcel`**: Validates `destinationCity`, `weightKg` (> 0), and `serviceType` (`standard` | `express`) before database operations.

### Richardson Maturity Model

**Level 2 (HTTP Verbs & Status Codes)**: The API models domain resources at distinct URIs (`/hubs`, `/parcels`, `/auth`) and uses semantic HTTP methods (`GET`, `POST`, `PATCH`) rather than a single RPC endpoint. It also returns standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`) to represent operation outcomes, without HATEOAS hypermedia links (Level 3).


## Task 4 – MongoDB, Mongoose Schemas & Business Rules

### Schemas & Indexes
- **Customer**: `name`, `email` (unique, lowercase), `password` (`select: false`), `phone`, `role` (`customer` | `agent` | `admin`, default `customer`), `timestamps: true`.
- **Hub**: `name`, `city`, `pincode` (6-digit regex), `isOperational` (default `true`), `timestamps: true`. Seeded with 3 hubs (1 non-operational).
- **Parcel**: `trackingId` (unique), `customerId` (`Customer` ref), `originHubId` (`Hub` ref), `destinationCity`, `weightKg` (0.1–30), `serviceType` (`standard` | `express`), `charge` (min 0), `status`, `timestamps: true`, and compound index `{ customerId: 1, createdAt: -1 }`.

### Database Error Conversion Example

The global `errorHandler` in `backend/src/middleware/errorHandler.js` converts raw Mongoose/MongoDB errors into clean HTTP responses:

- **Duplicate Key (`11000` → `409 Conflict`)**: Registering with an already-used email triggers MongoDB error code `11000` (`E11000 duplicate key error collection: ...`). Instead of exposing the raw database error, the handler returns:
  - Status: `409`
  - Body: `{ "message": "Duplicate value for email" }`
- **ValidationError → `400 Bad Request`** and **CastError → `400 Bad Request`** (e.g., invalid `ObjectId` for `originHubId` returns `{ "message": "Invalid _id format" }`).


## Task 5 – Caching, Event-Driven Processing & Scaling Analysis

### A & B. `node-cache` Response-Time Measurements (`GET /api/v1/hubs`)

Measured against the running Express + MongoDB server (key `hubs:all`, TTL `60s`, invalidated on `PATCH /api/v1/hubs/:id`):

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | `34.03` | `4.09` |
| 2 | `4.05` | `1.87` |
| 3 | `3.06` | `1.90` |
| **Average** | **`13.71`** | **`2.62`** |

### C. Event-Driven Notification Evidence

`POST /api/v1/parcels` emits `parcel-booked` via `events/parcelEvents.js` and returns HTTP `201` immediately while `listeners/notificationListener.js` simulates a 2-second SMS delay in the background:

```text
[NOTIFY] start 2026-12-08T09:38:55.168Z - Sending SMS to alice@test.com for SP-1796722735165-208 (Mumbai)
POST /api/v1/parcels 201 - 5ms
[NOTIFY] done 2026-12-08T09:38:57.176Z - SMS sent for SP-1796722735165-208
```

### D. Scaling Analysis (3 Backend Instances)

1. **`node-cache` across 3 instances**: Each Node.js process maintains its own isolated in-memory cache. When an agent updates a hub on Instance A (`cache.del('hubs:all')`), Instances B and C still serve stale hub data until their 60s TTL expires, and cache memory is duplicated 3× with a lower hit rate.
2. **In-process `EventEmitter` across 3 instances**: Events emitted on Instance A are only received by listeners inside Instance A. If that instance crashes during the 2-second SMS delay, the notification is lost with no persistence or retry, and other instances cannot share background worker load.
3. **Suitable shared replacements**: Use **Redis** as a centralized, shared cache (with immediate cross-instance invalidation) and a **message broker / job queue** (such as **BullMQ with Redis**, **RabbitMQ**, or **Kafka**) for durable, retryable, cross-instance background processing.
4. **How stateless service design solves these problems**: Keeping all runtime state (cache, sessions/JWT, job queues) out of individual Node.js process memory and in shared external services ensures any instance can handle any request interchangeably, enabling safe horizontal scaling behind a load balancer.

## Required Screenshots / Evidence Checklist

- [ ] Browser DevTools **Network** tab (with **Slow 3G** throttling) showing lazy-loaded `AgentPanel` chunk (`AgentPanel-*.js`) fetched on navigating to `/agent`.
- [ ] Frontend UI screenshots: Login/Register, Book Parcel (live charge calculation + `trackingId`), My Parcels (status badges, `EXPRESS` badge, status filter, cancel).
- [ ] Postman screenshots: `X-Cache: MISS` (3 runs) and `X-Cache: HIT` (3 runs) on `GET /api/v1/hubs`, plus cache invalidation after `PATCH /api/v1/hubs/:id`.
- [ ] Backend terminal screenshot showing `POST /api/v1/parcels 201` logged before `[NOTIFY] done`.
