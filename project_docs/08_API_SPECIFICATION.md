# 🔌 Dharma Setu — API Specification

**Document Version**: 1.0.0  
**Date**: August 2026  
**Base URL**: `http://localhost:5000/api`  
**Authentication**: JWT Bearer Token  
**Content-Type**: `application/json`

---

## 1. Global Standards

### 1.1 Response Format

**Success:**
```json
{ "success": true, "data": { ... }, "message": "string", "timestamp": "ISO-8601" }
```

**Error:**
```json
{ "success": false, "error": "string", "details": [...], "timestamp": "ISO-8601" }
```

### 1.2 Authentication Header
```
Authorization: Bearer <jwt_token>
```

### 1.3 Rate Limits
- **Global**: 200 req / 15 min (production), 500 (dev)
- **Auth endpoints**: 10 req / 15 min (skip successful)

---

## 2. Health & Readiness

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | None | Liveness probe — returns uptime, version |
| GET | `/api/ready` | None | Readiness probe — verifies DB connectivity |

### GET /api/health
```json
// 200 OK
{ "status": "healthy", "version": "1.0.0", "uptime": 3600, "timestamp": "..." }
```

### GET /api/ready
```json
// 200 OK
{ "status": "ready", "database": { "healthy": true, "driver": "pg" }, "uptime": 3600 }
// 503 Service Unavailable
{ "status": "unavailable", "error": "Connection refused" }
```

---

## 3. Authentication (`/api/auth`)

### POST /api/auth/register
Create new user account.

| Field | Type | Required | Validation |
|---|---|---|---|
| `name` | string | Yes | Non-empty |
| `email` | string | Yes | Valid email, unique |
| `password` | string | Yes | Min 8 characters |
| `phone` | string | No | — |

```json
// 201 Created
{ "success": true, "data": { "user": {...}, "token": "jwt...", "refreshToken": "jwt..." } }
// 409 Conflict
{ "success": false, "error": "Email already registered" }
```

### POST /api/auth/login
Authenticate with email/password.

| Field | Type | Required |
|---|---|---|
| `email` | string | Yes |
| `password` | string | Yes |

```json
// 200 OK
{ "success": true, "data": { "user": {...}, "token": "jwt...", "refreshToken": "jwt..." } }
// 401 Unauthorized
{ "success": false, "error": "Invalid credentials" }
```

### POST /api/auth/google
Google OAuth sign-in.

| Field | Type | Required |
|---|---|---|
| `credential` | string | Yes (Google ID token) |

### GET /api/auth/verify
Verify current JWT token. Header: `Authorization: Bearer <token>`

### POST /api/auth/refresh
Refresh expired access token.

| Field | Type | Required |
|---|---|---|
| `refreshToken` | string | Yes |

---

## 4. Temples (`/api/temples`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/temples` | None | List all temples |
| GET | `/api/temples/:id` | None | Get temple by ID |
| GET | `/api/temples/search?q=` | None | Search temples |
| POST | `/api/temples/submit` | User | Submit temple for review |

### Temple Object
```json
{
    "id": 1,
    "name": "Kedarnath Temple",
    "location": "Kedarnath, Uttarakhand",
    "deity": "Shiva",
    "crowdLevel": "High",
    "darshanTimings": "6:00 AM - 3:00 PM, 5:00 PM - 7:30 PM",
    "estimatedCost": 5000,
    "estimatedDays": 3,
    "verificationStatus": "verified",
    "lat": 30.7352,
    "lng": 79.0669,
    "imageUrl": "/images/kedarnath.jpg",
    "tags": ["Jyotirlinga", "Shiva", "Char Dham"],
    "history": "...",
    "circuitOrder": { "char_dham": 1, "jyotirlinga": 11 }
}
```

---

## 5. Poojas (`/api/poojas`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/poojas` | None | List all poojas |
| GET | `/api/poojas/:id` | None | Get pooja by ID |

### Pooja Object
```json
{
    "id": 1,
    "name": "Ganapathy Homam",
    "description": "...",
    "cost": 2100,
    "duration": "2 hours",
    "serviceType": "General",
    "deity": "Ganesha",
    "templeIds": [1, 5],
    "benefits": "...",
    "samagri": "...",
    "procedure": "...",
    "isOnline": true
}
```

---

## 6. Yatras (`/api/yatras`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/yatras` | None | List all yatras |
| GET | `/api/yatras/:id` | None | Get yatra by ID |

---

## 7. Bookings (`/api/bookings`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/bookings` | User | Create booking |
| GET | `/api/bookings` | User | Get user's bookings |
| PATCH | `/api/bookings/:id/cancel` | User | Cancel booking |

### POST /api/bookings

| Field | Type | Required | Description |
|---|---|---|---|
| `type` | string | Yes | `darshan\|pooja\|yatra\|pandit\|donation\|mart\|custom_yatra` |
| `itemId` | number | Yes | ID of the service/item |
| `itemName` | string | Yes | Display name |
| `cost` | number | Yes | Total cost |
| `bookingDate` | string | No | ISO date string |
| `timeSlot` | string | No | Time slot selection |
| `details` | object | No | Type-specific details |

### PATCH /api/bookings/:id/cancel

| Field | Type | Required |
|---|---|---|
| `reason` | string | No |

---

## 8. Sankalpas (`/api/sankalpas`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/sankalpas` | User | Create sankalpa order |
| GET | `/api/sankalpas` | User | Get user's sankalpas |
| GET | `/api/sankalpas/:id` | User | Get sankalpa by ID |
| PATCH | `/api/sankalpas/:id/status` | Pandit/Admin | Update status |
| POST | `/api/sankalpas/:id/proof` | Pandit | Upload proof |

### POST /api/sankalpas

| Field | Type | Required |
|---|---|---|
| `sevaId` | number | Yes |
| `devoteeName` | string | Yes |
| `gotra` | string | Yes |
| `rashi` | string | No |
| `nakshatra` | string | No |
| `address` | string | Yes |
| `pincode` | string | Yes |
| `phone` | string | Yes |
| `date` | string | Yes |
| `panditId` | number | Yes |

### Status Transitions
```
Pending → Accepted → InProgress → Completed → ProofUploaded → PrasadShipped → Delivered
```

---

## 9. Books (`/api/books`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/books` | None | List all books |
| GET | `/api/books/:key/content` | None | Get book content by key |

---

## 10. AI (`/api/ai`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/ai/chat` | User | AI Guru conversation |
| POST | `/api/ai/explain` | User | Scripture verse explanation |
| POST | `/api/ai/shop` | User | AI shopping assistant |

### POST /api/ai/chat

| Field | Type | Required |
|---|---|---|
| `message` | string | Yes |
| `history` | array | No |

```json
// 200 OK
{ "success": true, "data": { "response": "According to the Bhagavad Gita..." } }
```

---

## 11. Chats (`/api/chats`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/chats/rooms` | None | List chat rooms |
| GET | `/api/chats/rooms/:id/messages` | User | Get room messages |
| POST | `/api/chats/rooms/:id/messages` | User | Send message |
| GET | `/api/chats/online` | User | Get online users |

### POST /api/chats/rooms/:id/messages

| Field | Type | Required |
|---|---|---|
| `text` | string | Yes |

---

## 12. Posts (`/api/posts`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/posts` | None | List all posts |
| POST | `/api/posts` | User | Create post |
| POST | `/api/posts/:id/like` | User | Toggle like |
| POST | `/api/posts/:id/comment` | User | Add comment |

---

## 13. Users (`/api/users`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/users/me` | User | Get current profile |
| PUT | `/api/users/me` | User | Update profile |
| POST | `/api/users/:id/follow` | User | Follow/unfollow |
| GET | `/api/users/me/preferences` | User | Get preferences |
| PUT | `/api/users/me/preferences` | User | Update preferences |
| DELETE | `/api/users/me` | User | Delete account |

---

## 14. Growth (`/api/growth`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/growth` | User | Get spiritual growth data |
| POST | `/api/growth/task` | User | Complete daily task |
| GET | `/api/growth/stats` | User | Get lifetime stats |

### POST /api/growth/task

| Field | Type | Required |
|---|---|---|
| `taskType` | string | Yes (`meditate\|seva\|shloka\|darshan\|chant`) |

---

## 15. Admin (`/api/admin`)

All admin endpoints require `Authorization: Bearer <admin_token>` and `role: admin`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/stats` | Dashboard analytics |
| GET | `/api/admin/activity` | Activity log |
| GET | `/api/admin/users` | List all users |
| PUT | `/api/admin/users/:id` | Update user (role change) |
| DELETE | `/api/admin/users/:id` | Delete user |
| GET | `/api/admin/pending-temples` | Pending temple submissions |
| PATCH | `/api/admin/pending-temples/:id` | Approve/reject temple |
| GET | `/api/admin/pending-pandits` | Pending pandit registrations |
| PATCH | `/api/admin/pending-pandits/:id` | Approve/reject pandit |
| POST | `/api/admin/temples` | Add temple |
| PUT | `/api/admin/temples/:id` | Update temple |
| DELETE | `/api/admin/temples/:id` | Delete temple |
| POST | `/api/admin/poojas` | Add pooja |
| PUT | `/api/admin/poojas/:id` | Update pooja |
| DELETE | `/api/admin/poojas/:id` | Delete pooja |
| POST | `/api/admin/yatras` | Add yatra |
| PUT | `/api/admin/yatras/:id` | Update yatra |
| DELETE | `/api/admin/yatras/:id` | Delete yatra |
| POST | `/api/admin/events` | Add event |
| PUT | `/api/admin/events/:id` | Update event |
| DELETE | `/api/admin/events/:id` | Delete event |
| POST | `/api/admin/books` | Add book |
| PUT | `/api/admin/books/:id` | Update book |
| DELETE | `/api/admin/books/:id` | Delete book |
| POST | `/api/admin/products` | Add product |
| PUT | `/api/admin/products/:id` | Update product |
| DELETE | `/api/admin/products/:id` | Delete product |
| GET | `/api/admin/bookings` | All bookings |

---

### 15.1 Launch settings and managed catalogs

| Method and path | Access | Behavior |
|---|---|---|
| GET `/api/launch-settings` | Public | Returns section states without caching. |
| PATCH `/api/admin/launch-settings` | Admin | Saves a `section` and `status` pair. |
| GET `/api/catalog/:collection` | Public | Reads `books`, `products`, or `remote_sevas` from the database. |
| POST `/api/admin/remote-sevas` | Admin | Adds a catalog entry with an existing temple and verified pandit. |

Section keys are `seva`, `gurukul`, `mart`, `satsang`, and `other`. Valid states are `hidden`, `visible`, and `live`. The server returns HTTP 409 for new bookings or orders when their section is paused. Existing booking history remains accessible to its owner.

### 15.2 Documentation

`GET /api/docs` returns the documentation catalog. `GET /api/docs/:id` returns the Markdown for a catalog entry. The runtime image packages the catalog files, including the root architecture and deployment guides.

## 16. Static Data (`/data`)

Static JSON data served via Express.static with allow-list security:

| Endpoint | Data |
|---|---|
| `/data/temples.json` | Temple data (EN) |
| `/data/temples.hi.json` | Temple data (Hindi) |
| `/data/temples.te.json` | Temple data (Telugu) |
| `/data/poojas.json` | Pooja data |
| `/data/yatras.json` | Yatra data |
| `/data/events.json` | Event data |
| `/data/books.json` | Book catalog |
| `/data/pandits.json` | Pandit directory |
| `/data/festivals.json` | Festival calendar |
| `/data/products.json` | Product catalog |
| `/data/remote_sevas.json` | Remote seva catalog |
| `/data/meditation.json` | Meditation data |
| `/data/chat_rooms.json` | Chat room definitions |
| `/data/spiritual_growth.json` | Growth configuration |

---

## 17. Error Codes Reference

| Status | Error Class | Example |
|---|---|---|
| 400 | `ValidationError` | Invalid email format, missing required field |
| 401 | `AuthenticationError` | Expired token, missing auth header |
| 403 | `AuthorizationError` | Non-admin accessing admin endpoint |
| 404 | `NotFoundError` | Temple ID not found |
| 409 | `ConflictError` | Email already registered |
| 429 | `RateLimitError` | Too many requests |
| 500 | Internal Error | Unhandled exception (message sanitized in production) |

---

*Dharma Setu — The Bridge to Dharma*  
*© 2026 Dharma Setu Technologies. All Rights Reserved.*
