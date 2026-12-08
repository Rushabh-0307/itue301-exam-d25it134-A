# itue301-exam-d25it134-A
AWDF End Sem Practical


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
