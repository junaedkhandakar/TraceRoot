# TraceRoot — Preliminary MVP

TraceRoot is an early-stage AgriTech platform that digitizes agricultural supply chains by connecting farmers, producers, and corporate buyers through a transparent and traceable interface.

## Core Propositions

1. **Agricultural Digitization:** Register farmers, farms, crops, and cultivation activities.
2. **Market Connectivity:** Help corporate buyers discover available produce and submit procurement inquiries.
3. **Trust & Transparency:** Generate QR-coded produce batches for traceability and provide a structured financing application workflow.

## Technology Stack (Frontend-Only MVP)

TraceRoot is intentionally built as a **zero-backend Single-Page Application (SPA)** for the preliminary validation stage:

- **React 19 + TypeScript + Vite:** Fast local development, strict type safety, and static bundle output deployable at zero/low hosting cost (Vercel, Netlify, GitHub Pages).
- **Tailwind CSS v4:** Utility-first styling with a custom earthy agricultural design system.
- **React Router v7:** Client-side routing with role-based route guards and public `/trace/:batchId` traceability views.
- **Zod:** Runtime schema validation for all forms and persisted records.
- **Browser `localStorage` Repository Layer:** Modular client-side persistence with schema versioning, clearly labeled demo seed data, and reset/export support.
- **Web Crypto API:** Client-side salted SHA-256 password hashing for MVP authentication simulation (clearly documented as MVP-grade local auth).
- **qrcode.react:** Real client-side QR code generation for produce batches.
- **Vitest + Testing Library:** Automated unit and workflow tests.

> **Important Note on MVP Scope:** There is no backend server in this preliminary MVP. All data is persisted locally in your browser (`localStorage`), and demo records are clearly badged as **Demo Data**. No real payments, lending, or third-party bank integrations occur.

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Run tests
npm test

# 4. Lint & type-check / build
npm run lint
npm run build
```

## Demo Accounts

On first launch, TraceRoot seeds clearly labeled demo accounts (password for all: `TraceRoot123!`):

- **Admin:** `admin@traceroot.demo`
- **Farmer:** `farmer@traceroot.demo`
- **Corporate Buyer:** `buyer@traceroot.demo`

You can also register a new account on the `/register` page.

## Documentation

- [Architecture & Trade-offs](docs/architecture.md)
