# Auth System — Scalable REST API with Role-Based Access

A full-stack application built with **Node.js + Express + MongoDB** on the backend and **React + Vite** on the frontend. Implements JWT authentication, role-based access control (user/admin), and full CRUD for tasks.

---

## Features

- User registration & login with bcrypt password hashing
- JWT-based authentication (7-day tokens)
- Role-based access: `user` vs `admin`
- Task CRUD — users manage their own, admins see everything
- API versioning (`/api/v1/...`)
- Input validation with Joi
- Swagger API docs at `/api-docs`
- Rate limiting, security headers (Helmet), CORS
- Admin panel: user list, platform stats, user deletion
- Clean React frontend with protected routes

---

## Project Structure

```
auth-system/
├── backend/
│   ├── src/
│   │   ├── config/         # DB connection, Swagger config
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth, validation, error handler
│   │   ├── models/         # Mongoose schemas (User, Task)
│   │   ├── routes/         # Express routers with JSDoc
│   │   ├── utils/          # JWT helpers, response helpers, seed script
│   │   └── server.js       # App entry point
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/     # Navbar, TaskModal, Toast, PrivateRoute
    │   ├── context/        # AuthContext (global auth state)
    │   ├── pages/          # Login, Register, Dashboard, AdminPanel
    │   ├── services/       # Axios instance with interceptors
    │   └── App.jsx
    └── package.json
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas URI)

### 1. Backend

```bash
cd backend
npm install

# Copy and fill in environment variables
cp .env.example .env

# Start dev server
npm run dev
```

The API will be available at `http://localhost:5000`.
Swagger docs: `http://localhost:5000/api-docs`

### 2. Seed the database (optional)

```bash
npm run seed
```

This creates:
- **Admin:** `admin@example.com` / `admin123`
- **User:** `jane@example.com` / `jane1234`

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

The app will be at `http://localhost:3000`.

---

## API Overview

| Method | Endpoint                  | Auth     | Role    | Description               |
|--------|---------------------------|----------|---------|---------------------------|
| POST   | /api/v1/auth/register     | No       | Any     | Register a new user       |
| POST   | /api/v1/auth/login        | No       | Any     | Login, receive JWT        |
| GET    | /api/v1/auth/me           | JWT      | Any     | Get own profile           |
| GET    | /api/v1/tasks             | JWT      | Any     | List tasks (own/all)      |
| POST   | /api/v1/tasks             | JWT      | Any     | Create a task             |
| GET    | /api/v1/tasks/:id         | JWT      | Any     | Get one task              |
| PATCH  | /api/v1/tasks/:id         | JWT      | Any     | Update a task             |
| DELETE | /api/v1/tasks/:id         | JWT      | Any     | Delete a task             |
| GET    | /api/v1/admin/stats       | JWT      | Admin   | Platform statistics       |
| GET    | /api/v1/admin/users       | JWT      | Admin   | List all users            |
| DELETE | /api/v1/admin/users/:id   | JWT      | Admin   | Delete a user             |

---

## Database Schema

### User
| Field      | Type     | Notes                          |
|------------|----------|--------------------------------|
| name       | String   | 2–50 chars                     |
| email      | String   | Unique, lowercase              |
| password   | String   | Bcrypt hashed, never returned  |
| role       | String   | `user` or `admin`, default user|
| timestamps | —        | createdAt, updatedAt           |

### Task
| Field       | Type     | Notes                              |
|-------------|----------|------------------------------------|
| title       | String   | 3–100 chars, required              |
| description | String   | Optional, max 500 chars            |
| status      | String   | `todo`, `in-progress`, `done`      |
| priority    | String   | `low`, `medium`, `high`            |
| owner       | ObjectId | Ref to User                        |
| timestamps  | —        | createdAt, updatedAt               |

---

## Scalability Notes

This project is structured to grow cleanly. Here's how it scales:

1. **Modular route/controller pattern** — adding a new entity (e.g., `notes`, `products`) is a matter of dropping in a new model, controller, and route file. No existing code needs to change.

2. **Horizontal scaling** — because auth state lives in stateless JWTs (not server-side sessions), multiple backend instances can run behind a load balancer without shared session storage.

3. **Caching layer** — frequently read data (e.g., admin stats, user profiles) can be fronted with Redis. The controller logic is already isolated, so adding a cache check before the DB call is straightforward.

4. **Microservices path** — the auth and task concerns are cleanly separated. In a higher-traffic scenario, `/api/v1/auth` and `/api/v1/tasks` could be split into independent services communicating over a message broker (e.g., RabbitMQ or Kafka).

5. **Database** — MongoDB's document model handles task schema evolution well (adding fields is non-breaking). For write-heavy workloads, sharding by `owner` is a natural partition key.

6. **Docker** — a `Dockerfile` + `docker-compose.yml` can wrap the backend and a MongoDB container for reproducible deployments.
