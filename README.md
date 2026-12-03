# 🏢 Smart Society Management System

A full-stack **MERN** application that digitises day-to-day housing-society operations: flat allocation, resident approvals, maintenance billing, complaints, notices and visitor tracking, with separate dashboards for **Admin**, **Resident** and **Security**.

**Live demo:** https://smart-society-management.vercel.app

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-20+-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)

---

## ✨ Features

### 👑 Admin
- Dashboard with society-wide stats (flats, residents, complaints, maintenance collected vs pending)
- **Manage Flats**: wings, flats, owner assignment, occupancy, vacate/delete
- **Manage Requests**: approve or reject residents' Owner/Tenant flat requests
- **Manage Residents**: edit, activate/deactivate or remove users, create Security accounts
- **Maintenance**: bulk-generate monthly bills for all flats, create special charges, mark overdue, track payments
- **Complaints**: view all complaints and update status (Open, In Progress, Resolved, Rejected)
- **Notices**: broadcast to everyone or target a flat, and see residents' Accept/Reject responses

### 🏠 Resident
- Sign up, then request a flat as **Owner** or **Tenant** and wait for admin approval
- Personal dashboard with dues and activity
- Raise and track complaints, view and pay maintenance, read and respond to notices

### 🛡️ Security
- Log visitor entry with flat and purpose, mark exit, search visitor history

### 🔒 Platform
- JWT authentication (httpOnly cookie + Bearer header), bcrypt password hashing
- Role-based route protection; the account is re-validated on every request, so deactivated users lose access immediately
- Unique compound indexes (wing + flat number), CORS allow-list from env, health-check endpoint
- Fully responsive UI (mobile drawer sidebar, wrapping headers, scrollable tables)

---

## 🧰 Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS 4, React Router, React Hook Form + Yup, Framer Motion, Axios, React Hot Toast |
| Backend | Node.js, Express, Mongoose, JSON Web Tokens, bcrypt, cookie-parser, cors |
| Database | MongoDB (Atlas or local) |
| Deployment | Vercel (frontend), any Node host such as Render or Railway (backend) |

---

## 📁 Project Structure

```
smart-society-management/
├── Client/                  # React + Vite frontend
│   └── src/
│       ├── components/      # layout, common UI, landing-page sections
│       ├── context/         # AuthContext
│       ├── layouts/         # Root / Protected / Dashboard layouts
│       ├── pages/           # admin, resident, security, common
│       ├── services/        # axios connector + API endpoint map
│       └── utils/
└── server/                  # Express API
    ├── config/              # database connection
    ├── controllers/
    ├── middelware/          # auth (protect, authorizeRoles, hasFlat)
    ├── models/              # User, Wing, Flat, FlatRequest, Complaint, Maintenance, Notice, Visitor
    ├── routes/
    └── scripts/             # initDb.js, seedWings.js, fixUserStatus.js
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- A MongoDB database (free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster works)

### 1. Clone
```bash
git clone https://github.com/Sawariya-Dixit/smart-society-management.git
cd smart-society-management
```

### 2. Backend
```bash
cd server
cp .env.example .env      # then fill in the values (see below)
npm install
npm run init-db           # one-time database setup (see "Database setup")
npm run dev               # http://localhost:4000
```

### 3. Frontend
```bash
cd Client
cp .env.example .env      # set VITE_API_URL=http://localhost:4000
npm install
npm run dev               # http://localhost:5173
```

Log in at `/login` with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` you put in `server/.env`.

---

## 🔐 Environment Variables

### `server/.env`

| Variable | Required | Description |
|---|---|---|
| `MONGO_URL` | ✅ | MongoDB connection string (`MONGO_URI` is accepted as a fallback) |
| `JWT_SECRET` | ✅ | Long random string used to sign tokens. The server refuses to start without it |
| `NODE_ENV` | ✅ in prod | Set to `production` for secure, cross-site cookies |
| `CLIENT_URL` | ✅ in prod | Allowed frontend origin(s) for CORS, comma separated, no trailing slash |
| `PORT` | – | Defaults to `4000` |
| `ADMIN_SETUP_KEY` | – | If set, `POST /api/auth/setup-admin` requires header `x-setup-key` |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | init only | First admin created by `npm run init-db` |
| `WINGS`, `SEED_FLATS`, `FLOORS`, `FLATS_PER_FLOOR` | init only | Seeding options (defaults: `A,B,C,D`, `true`, `4`, `4`) |

Generate a secret:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### `Client/.env`

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend base URL without `/api` and without a trailing slash |

---

## 🗄️ Database Setup

`npm run init-db` prepares a brand-new, empty database. It is **idempotent**, so running it again is safe.

1. Creates all collections and syncs indexes
2. Seeds wings **A, B, C, D**
3. Creates the first **admin** from `ADMIN_*` env values (password is hashed)
4. Seeds **flats** in every wing: 4 floors × 4 flats gives `101–104`, `201–204`, `301–304`, `401–404`

Collections: `users`, `wings`, `flats`, `flatrequests`, `complaints`, `maintenances`, `notices`, `visitors`.

Helpful scripts:
```bash
node updateRole.js user@example.com ADMIN   # change a user's role
```

---

## 🔌 API Overview

All routes are prefixed with `/api`.

| Prefix | Purpose |
|---|---|
| `/auth` | setup-admin, register, login, profile, residents, create-security, toggle status, delete user |
| `/wing` | list wings |
| `/flat` | list/create/delete flats, flats by wing, owners, assign, vacate |
| `/flat-requests`, `/update-requests` | resident flat requests and admin approval |
| `/complaints` | create, my complaints, all complaints, update status |
| `/notice` | create, list, my notices, update, delete, respond |
| `/maintenance` | create, bulk-generate, list, my bills, pay, mark overdue, reminders |
| `/visitor` | add visitor, exit visitor, history |
| `/dashboard` | admin and resident statistics |
| `/health` | uptime check (no `/api` prefix) |

Protected routes expect `Authorization: Bearer <token>` (or the `token` cookie).

---

## ☁️ Deployment

**Backend** (Render, Railway or similar)
1. Root directory: `server`, build command: `npm install`, start command: `npm start`
2. Add the env variables above (`MONGO_URL`, `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_URL`)
3. Run `npm run init-db` once (local machine pointing at the production `MONGO_URL`, or the host's shell)

**Frontend** (Vercel)
1. Set **Root Directory** to `Client`
2. Add `VITE_API_URL` pointing to the deployed backend
3. Deploy. `Client/vercel.json` already rewrites all routes to `index.html` for the SPA

> `CLIENT_URL` on the backend must exactly match the Vercel URL, otherwise the browser blocks requests with a CORS error.

---

## 🛣️ Roadmap
- Online payment gateway integration for maintenance
- Email / SMS reminders
- Visitor pre-approval by residents
- Automated tests and CI

---

## 👤 Author

**Sawariya Dixit**
[LinkedIn](https://www.linkedin.com/in/sawariya-dixit/) · [GitHub](https://github.com/Sawariya-Dixit) · sawariyadixit085@gmail.com

⭐ If you found this project useful, consider giving it a star.
