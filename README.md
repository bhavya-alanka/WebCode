# ScholarSpend — Student Expense Tracker

A responsive, multi-user personal finance management web application designed for students to record, manage, and analyze their daily expenses in **INR (₹)**.

Built with **React**, **Tailwind CSS**, **Chart.js**, **Express**, and **SQLite** (`node:sqlite`), featuring per-user authentication and isolated account data.

---

## Features

- **Unified Finance Dashboard**
  - Monthly spending total, transaction count, customizable monthly budget, and remaining budget with status alerts (healthy, >= 80% warning, over-budget).
  - Month selector to inspect any month's spending and budget performance.
- **Expense Management (CRUD)**
  - Add, edit, and delete expenses with a confirmation dialog.
  - Categories: `Food`, `Travel`, `Education`, `Shopping`, `Entertainment`, `Health`, `Hostel`, and `Other`.
  - Search by description, category, amount, or date; filter by category or exact date; sort by newest or oldest.
  - Optional one-click sample student dataset loader for quick exploration on empty accounts.
- **Real-Time Analytics**
  - **Category Breakdown**: Interactive Chart.js Doughnut chart with percentage shares and sorted category totals.
  - **Monthly Spending Trends**: 6-month Chart.js Bar chart comparing monthly totals against your monthly budget.
- **Multi-User Authentication & Security**
  - User registration and sign-in with per-user isolated expenses and budgets in SQLite.
  - Salted `crypto.scryptSync` password hashing with constant-time verification (`crypto.timingSafeEqual`).
  - HS256 JWT sessions stored in `HttpOnly`, `SameSite=Lax` cookies.
  - Security headers via `helmet` (CSP, `nosniff`, `frame-ancestors 'none'`), `16kb` JSON payload limit, rate limiting (`express-rate-limit`), and strict client + server input validation.
- **Responsive UI/UX**
  - Navy blue, white, and subtle accent palette with desktop sidebar navigation, mobile drawer, and mobile bottom bar.
  - Accessible form labels, keyboard-dismissible modals (`Escape`), empty states, and toast notifications.

---

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS v4, Chart.js (`react-chartjs-2`), Lucide Icons
- **Backend:** Node.js (v22+), Express 5, `node:sqlite`, `jsonwebtoken`, `helmet`, `cookie-parser`, `express-rate-limit`
- **Testing:** Vitest, React Testing Library, `jsdom`, Supertest

---

## Project Structure

```text
├── index.html
├── package.json
├── vite.config.js
├── server/
│   ├── app.js                  # Express app, Helmet CSP, rate limiters, static SPA serving
│   ├── config.js               # Port, cookie settings, JWT secret management
│   ├── db.js                   # SQLite schema & connection (users, expenses)
│   ├── index.js                # Server entry point
│   ├── middleware/auth.js      # JWT cookie verification & user lookup
│   ├── routes/
│   │   ├── auth.js             # /api/auth/* (register, login, logout, me)
│   │   └── expenses.js         # /api/expenses/* and /api/budget
│   └── utils/
│       ├── crypto.js           # Salted scrypt hashing & timingSafeEqual verification
│       └── validators.js       # Server-side payload & calendar date validation
└── src/
    ├── App.jsx                 # Session bootstrap, workspace state, modals & routing
    ├── components/             # AuthScreen, Dashboard, Sidebar, Charts, Forms, Modals
    ├── constants/categories.js # Category metadata, colors & icons
    ├── utils/api.js            # Fetch client with cookie credentials & error handling
    ├── utils/formatters.js     # INR currency & date/month formatting helpers
    └── __tests__/              # Backend API, utility, and UI integration tests
```

---

## Getting Started

### Prerequisites

- **Node.js v22.12+** (required for built-in `node:sqlite`)
- **npm**

### Installation

```bash
npm install
```

### Development (Frontend + Backend)

Runs the Express API server (`http://localhost:5000`) and Vite dev server (`http://localhost:5173`, proxying `/api`) together:

```bash
npm run dev
```

### Production Build & Start

```bash
npm run build
npm start
```

The Express server will serve both the API and the built frontend on `http://localhost:5000` (or `PORT` if configured).

### Environment Variables (Optional locally; `DATABASE_URL` required on Vercel)

- `DATABASE_URL` (or `POSTGRES_URL`) — PostgreSQL connection string (Neon / Vercel Postgres). When unset locally, the server automatically uses SQLite (`server/data/expenses.db`).
- `JWT_SECRET` — Signing secret (minimum 32 characters). Recommended for production; if omitted locally, a random secret is generated in `server/data/.jwt-secret`.
- `PORT` — Server port (defaults to `5000`).

### Deploying to Vercel with Neon / Vercel Postgres

1. Import this repository in Vercel (uses [vercel.json](vercel.json) and [api/index.js](api/index.js)).
2. Add a **Neon** or **Vercel Postgres** database in your Vercel project (**Storage** tab or Marketplace) so `DATABASE_URL` / `POSTGRES_URL` is set.
3. Add `JWT_SECRET` (any random string >= 32 chars) under **Settings → Environment Variables**.
4. Redeploy — the `users` and `expenses` tables are created automatically on the first request.

---

## Running Tests

```bash
npm test
```

Includes:
- `src/__tests__/server.test.js` — API security headers, authentication, rate-free route checks, input validation, and strict multi-user isolation using Supertest + in-memory SQLite.
- `src/__tests__/App.test.jsx` — React UI integration tests for auth flows, expense CRUD, filtering/sorting, budget updates, and session restoration.
- `src/__tests__/utils.test.js` — Unit tests for INR/date formatters, categories, and storage helpers.

---

## API Endpoints

| Method | Endpoint | Auth Required | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | No | Health check |
| `POST` | `/api/auth/register` | No | Register a new user & set session cookie |
| `POST` | `/api/auth/login` | No | Sign in & set session cookie |
| `POST` | `/api/auth/logout` | No | Clear session cookie |
| `GET` | `/api/auth/me` | Yes | Fetch current authenticated user |
| `GET` | `/api/expenses` | Yes | List expenses for the logged-in user |
| `POST` | `/api/expenses` | Yes | Create a new expense |
| `PUT` | `/api/expenses/:id` | Yes | Update an owned expense |
| `DELETE` | `/api/expenses/:id` | Yes | Delete an owned expense |
| `POST` | `/api/expenses/sample` | Yes | Seed sample student expenses (empty accounts only) |
| `PUT` | `/api/budget` | Yes | Update the user's monthly budget |

---

## Other Files in Repository

- `calculator.html` & `style.css` — Standalone calculator files from the initial `WebCode` repository.
