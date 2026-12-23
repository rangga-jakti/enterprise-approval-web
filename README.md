# Enterprise Approval Web

Frontend for an enterprise approval workflow: employees submit requests,
managers and finance review them in stages, and every action lands in an
audit log. Built with Next.js 16, React 19, TypeScript, Tailwind CSS 4,
shadcn/ui, TanStack Query, Zustand, React Hook Form, and Zod.

## Features

- Login and registration with token based auth
- Dashboard with request summary by status and category
- Request list and detail, with categories: procurement, travel,
  reimbursement, budget, and other
- Staged approval flow: draft, submitted, manager review, finance review,
  approved, rejected, cancelled
- Role based approval rights for admin, manager, finance, and employee
- User management and audit log views
- Export of request lists to CSV and print ready PDF

## Getting started

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

The app talks to a separate backend API. Set the base URL with an
environment variable, otherwise it defaults to
`http://localhost:5000/api/v1`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1 npm run dev
```

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run unit tests for the approval helpers |

## Project layout

```text
src/
  app/         Routes: dashboard, requests, users, audit-logs, login, register
  components/  UI components
  hooks/       React hooks
  lib/         API client, formatting and approval helpers, CSV/PDF export
  store/       Zustand auth store
  types/       Shared TypeScript types
```

## License

MIT. See [LICENSE](LICENSE).
