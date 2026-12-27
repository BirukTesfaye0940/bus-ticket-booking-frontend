# Bus Ticket Booking Frontend

Single React + TypeScript + Vite web app serving Passenger, Staff, and Operator/Admin workflows via role-based layouts and routes.

## Stack

- Vite + React + TypeScript
- Tailwind CSS v4
- shadcn/ui configuration (`components.json`, `@/lib/utils`)
- React Router
- Lucide icons

## Getting Started

```bash
cp .env.example .env
npm install
npm run dev
```

In development, Vite proxies `/api` requests to `http://localhost:8080` (the Go API Gateway).

## Structure

```text
src/
├── app/            # Router, providers, role guards
├── components/ui/  # shadcn/ui primitives
├── features/       # Feature modules (auth, fleet, booking, tickets, notifications, staff, admin)
├── layouts/        # Role-specific shells (Passenger, Staff, Admin)
├── lib/            # API client, auth helpers, utilities
└── types/          # API DTOs matching backend snake_case JSON
```
