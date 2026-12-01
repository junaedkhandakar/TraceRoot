# TraceRoot MVP Architecture

## 1. Architectural Style: Modular Client-Side Monolith (No Backend)

For the preliminary / pre-launch validation stage, TraceRoot uses a **frontend-only modular monolithic architecture** built with React, TypeScript, and Vite.

### Why No Backend?
- **Zero infrastructure cost:** Deploys as static assets to any CDN (Netlify, Vercel, GitHub Pages).
- **Zero operational overhead:** No database servers, migrations, or API hosting to maintain during early stakeholder demos.
- **Clean migration path:** All data access goes through `src/services/storage.ts` and domain repositories (`src/services/*.ts`), making it straightforward to swap `localStorage` calls for REST/GraphQL endpoints when moving beyond the preliminary MVP.

### Trade-offs
- **Multi-user sync:** Data is scoped to the browser's `localStorage`. Different browsers/devices do not share state in this MVP.
- **Authentication:** Passwords are hashed client-side using the Web Crypto API (`SHA-256` + per-user salt) and stored in `localStorage`. This demonstrates the UX, RBAC, and session lifecycle, but is not a substitute for server-side auth in production.

## 2. Folder Structure

```text
src/
├── components/
│   ├── layout/        # AppShell, Sidebar, Topbar, ProtectedRoute
│   └── ui/            # Button, Input, Select, Card, Badge, Modal, Table, Alert, EmptyState
├── contexts/          # AuthContext, ToastContext
├── data/              # Clearly labeled demo seed data
├── pages/             # Route-level pages organized by domain
├── services/          # localStorage persistence, auth, and domain repositories
├── types/             # Domain models, roles, Zod validation schemas
├── utils/             # Formatting, IDs, CSV/JSON helpers, crypto
└── test/              # Test setup and workflow/unit tests
```

## 3. Roles & Access Control (RBAC)

- **Admin (`admin`):** Full visibility across farmers, farms, crops, buyers, inquiries, batch verification, financing application review, and analytics.
- **Farmer (`farmer`):** Manage own farmer profile, farms, crops, cultivation activities, produce batches, and financing applications; respond to buyer inquiries.
- **Corporate Buyer (`buyer`):** Manage buyer profile, browse available produce listings, submit and track procurement inquiries, and inspect batch traceability.
- **Public (Unauthenticated):** Can view `/trace/:batchId` to verify produce batch origin and recorded quality/farm details.
