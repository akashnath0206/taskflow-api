# TaskFlow API 🚀

A production-ready REST API for task management, built with **Node.js**, **TypeScript**, **Express**, and **Prisma** (SQLite for dev, easily swappable to PostgreSQL).

## ✨ Features

- 🔐 JWT authentication with **access + refresh token rotation**
- 🍪 HttpOnly cookie for refresh tokens (XSS-safe)
- 🔒 bcrypt password hashing (cost factor 12)
- 📋 Full Task CRUD with **pagination, filtering, searching & sorting**
- ✅ Toggle task status endpoint
- 🛡️ Helmet, CORS, rate limiting
- 📦 Prisma ORM with full type safety
- 🪵 Winston structured logging

---

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18
- npm ≥ 9

### 1. Clone & install
```bash
git clone https://github.com/YOUR_USERNAME/taskflow-api.git
cd taskflow-api
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```
Edit `.env` — the defaults work for local development.

> **Generate strong JWT secrets:**
> ```bash
> node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
> ```

### 3. Set up the database
```bash
npx prisma generate          # generate Prisma client
npx prisma migrate dev --name init   # create tables
npm run db:seed              # optional: add demo users & tasks
```

### 4. Run
```bash
npm run dev        # development (hot reload)
npm run build      # compile TypeScript
npm start          # production
```

API is available at **http://localhost:4000**

---

## 📡 API Endpoints

### Health
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/health` | Server health check |

### Auth — `/auth`
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/auth/register` | ❌ | Create account |
| POST | `/auth/login` | ❌ | Login, get tokens |
| POST | `/auth/refresh` | ❌ | Rotate refresh token |
| POST | `/auth/logout` | ❌ | Revoke refresh token |
| POST | `/auth/logout-all` | ✅ | Revoke all sessions |
| GET | `/auth/me` | ✅ | Get current user |

### Tasks — `/tasks`
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/tasks` | List tasks (paginated) |
| POST | `/tasks` | Create task |
| GET | `/tasks/:id` | Get single task |
| PATCH | `/tasks/:id` | Update task |
| DELETE | `/tasks/:id` | Delete task |
| PATCH | `/tasks/:id/toggle` | Toggle PENDING ↔ COMPLETED |

### Query params for `GET /tasks`
| Param | Type | Example |
|-------|------|---------|
| `page` | number | `?page=2` |
| `limit` | number | `?limit=20` |
| `status` | enum | `?status=PENDING` |
| `search` | string | `?search=design` |
| `sortBy` | string | `?sortBy=dueDate` |
| `order` | asc/desc | `?order=asc` |

---

## 📦 Request / Response Examples

### Register
```json
POST /auth/register
{
  "email": "alice@example.com",
  "username": "alice",
  "password": "Password123!"
}
```

### Login
```json
POST /auth/login
{
  "email": "alice@example.com",
  "password": "Password123!"
}
// Response:
{
  "success": true,
  "data": {
    "user": { "id": "...", "email": "alice@example.com", "username": "alice" },
    "accessToken": "eyJ..."
  }
}
// refreshToken set as HttpOnly cookie automatically
```

### Create Task
```json
POST /tasks
Authorization: Bearer <accessToken>
{
  "title": "Ship the feature",
  "description": "Deploy v2 to production",
  "priority": "HIGH",
  "dueDate": "2025-12-31T00:00:00Z"
}
```

---

## 🗄️ Database Schema

```
User         Task           RefreshToken
──────────   ────────────   ────────────────
id           id             id
email        title          token
username     description    userId
passwordHash status         expiresAt
createdAt    priority       revokedAt
updatedAt    dueDate        createdAt
             userId
             createdAt
             updatedAt
```

---

## 🧪 Demo Credentials (after seeding)

| Email | Password |
|-------|----------|
| alice@taskflow.dev | Password123! |
| bob@taskflow.dev | Password123! |

---

## 🔧 Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Compile TypeScript |
| `npm start` | Run compiled output |
| `npm run db:generate` | Regenerate Prisma client |
| `npm run db:migrate` | Run migrations |
| `npm run db:studio` | Open Prisma Studio GUI |
| `npm run db:seed` | Seed demo data |

---

## 🛠️ Tech Stack

- **Runtime:** Node.js 18+
- **Language:** TypeScript 5
- **Framework:** Express 4
- **ORM:** Prisma 5 (SQLite / PostgreSQL)
- **Auth:** JWT (jsonwebtoken) + bcryptjs
- **Validation:** express-validator
- **Security:** Helmet, cors, express-rate-limit
- **Logging:** Winston
