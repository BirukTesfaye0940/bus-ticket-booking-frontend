# Wayfare Frontend

Bilingual (**English** + **Amharic**) React + TypeScript + Vite web app serving **Passenger**, **Staff**, and **Admin/Operator** workflows against the Go API Gateway (`/api/v1`).

## Tech Stack

- **UI:** React 19, TypeScript, Tailwind CSS v4, shadcn/ui primitives (Radix + `lucide-react`)
- **Routing:** React Router v7 with role-based layouts and lazy-loaded route splitting
- **Server State:** TanStack Query (`@tanstack/react-query`) over a typed `fetch` client (`src/lib/api.ts`)
- **Forms:** `react-hook-form` + `zod`
- **i18n:** `i18next` + `react-i18next` (`en` / `am`, `ETB` / `ብር`, Gregorian calendar)
- **QR & Payments:** `qrcode.react`, `html5-qrcode`, `@stripe/react-stripe-js`

## Getting Started

```bash
cp .env.example .env
npm install
npm run dev
```

In development, Vite proxies `/api` requests to `http://localhost:8080` (start the backend with `docker compose up --build -d` inside `../bus-ticket`).

### Environment Variables

- `VITE_API_BASE_URL` — API Gateway base path (default `/api/v1`)
- `VITE_STRIPE_PUBLISHABLE_KEY` — Optional in local dev. When empty, seat reservation still creates `PENDING` bookings and shows a calm dev notice instead of crashing.

## Theming

Light mode only for v1. **Every color is defined as a CSS variable in `:root` inside `src/index.css`** — change values there to retheme the entire app from one place.

## Role Areas

- **`/`** (Passenger) — Departure search, seat map & reservation, Stripe checkout, perforated QR tickets, self-service cancel, notifications
- **`/staff`** (Staff, Operator Admin, Super Admin) — Schedule manifests, camera QR + manual boarding, offline cash proxy sales
- **`/admin`** (Operator Admin, Super Admin) — Fleet & booking KPIs, buses & 2+2 seat layout builder, routes, schedules, staff account creation, failed notification retries

## Verification

```bash
npm run build   # TypeScript check + production bundle
npm run lint    # Oxlint
```
