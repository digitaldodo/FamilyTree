# FamilyLegacy — Interactive Family Tree Builder

> "Preserve generations beautifully."

A production-ready web application for creating, visualizing, and managing family trees. Built with a focus on emotional user experience, it features an interactive tree UI, rich member profiles, a cinematic memories timeline, multi-format exports (PDF/PNG/JSON), family greeting cards, and PWA offline support.

## Key Features

- **Interactive Family Trees** — Drag, pan, and zoom through generations with animated connections.
- **Rich Member Profiles** — Store bios, photos, dates, occupations, and life events per member.
- **Memories & Timeline** — Chronological view of family milestones with photo albums.
- **Family Greetings Studio** — Create custom greeting cards with member photos and celebration templates.
- **Export & Backup** — Save your tree as PDF/PNG, or export raw data as JSON.
- **Multi-Tree Support** — Own or collaborate on multiple family trees with role-based permissions.
- **PWA Ready** — Installable on mobile with offline shell caching.
- **Public Tree Sharing** — Share a read-only view of your tree via a public link.
- **Dark / Light Theme** — Full theme support via next-themes.

## Tech Stack

| Layer              | Technology                          |
| ------------------ | ----------------------------------- |
| Framework          | Next.js 16 (App Router)             |
| Language           | TypeScript 5                        |
| Styling            | Tailwind CSS v4                     |
| Animations         | Motion (Framer Motion v12)          |
| Tree Visualization | React Flow (`@xyflow/react`)        |
| Authentication     | Auth.js v5 (NextAuth beta)          |
| Media Storage      | Cloudinary                          |
| ORM                | Prisma 7 (with `@prisma/adapter-pg`)|
| Database           | PostgreSQL                          |
| State Management   | Zustand + TanStack Query            |
| Theme              | next-themes                         |
| PWA                | `@ducanh2912/next-pwa`              |

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL database (local or hosted, e.g. Neon / Supabase)
- Cloudinary account (free tier is sufficient)
- npm

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/inva07/FamilyLegacy.git
cd FamilyLegacy

# 2. Install dependencies
npm install

# 3. Copy the example environment file
cp .env.example .env.local
```

### Environment Variables

Edit `.env.local` with your actual values (never commit this file):

```env
# PostgreSQL connection string
DATABASE_URL="postgresql://user:password@localhost:5432/familylegacy?schema=public"

# Application URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="FamilyLegacy"

# Auth.js / NextAuth
# Generate with: openssl rand -base64 32
NEXTAUTH_SECRET="your-secure-random-secret"
NEXTAUTH_URL="http://localhost:3000"

# Google OAuth (optional — only needed if Google sign-in is enabled)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Cloudinary
CLOUDINARY_CLOUD_NAME="your-cloud-name"
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

### Database Setup

```bash
# Generate the Prisma Client
npx prisma generate

# Apply all migrations to your database
npx prisma migrate deploy

# (Optional) Seed with sample data
npx prisma db seed
```

> **Note:** Use `prisma migrate deploy` for existing databases (production-safe). Use `prisma migrate dev` only in local development when you intend to create new migrations.

### Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Script            | Description                                       |
| ----------------- | ------------------------------------------------- |
| `npm run dev`     | Start Next.js development server                  |
| `npm run build`   | Production build (webpack)                        |
| `npm run start`   | Start production server                           |
| `npm run lint`    | Run ESLint (zero warnings policy)                 |
| `npm run seed`    | Seed the database with sample data                |
| `npm run cleanup` | Run relationship cleanup utility                  |

## Deployment (Vercel)

This project includes a `vercel.json` that configures the build command and security headers.

1. Push your code to GitHub (the `inva07/FamilyLegacy` repository).
2. Import the project in the [Vercel Dashboard](https://vercel.com/new).
3. Add **all required environment variables** in the Vercel project settings (Production, Preview, Development environments).
4. Vercel will detect Next.js automatically and use `npm run vercel-build` (`prisma migrate deploy && next build --webpack`) as the build command.
5. Deploy.

> **Important:** The `vercel-build` script runs `prisma migrate deploy` before building. Ensure `DATABASE_URL` is set in Vercel's environment variables before the first deployment.

## Architecture

```
src/
├── app/
│   ├── (auth)/          # Login, register, forgot-password pages
│   ├── (dashboard)/     # Authenticated pages: tree, members, memories, greetings, profile
│   ├── api/             # RESTful API routes (trees, members, relationships, memories, media…)
│   └── public/          # Public-facing pages (shared trees)
├── components/
│   ├── features/        # Domain components (tree, members, greetings, memories…)
│   └── ui/              # Primitive UI components (button, dialog, input…)
├── domain/              # Business logic (genealogy engine, inference)
├── hooks/               # Custom React hooks
├── lib/                 # Shared utilities (prisma client, cloudinary, permissions…)
├── services/            # API service functions
├── store/               # Zustand stores
├── types/               # Shared TypeScript types
├── utils/               # Helper utilities
└── validations/         # Zod schemas for request validation
```

- **App Router** — File-based routing with layouts, loading states, and error boundaries.
- **Route Groups** — `(dashboard)` for authenticated pages with shared layout, `(auth)` for auth pages.
- **Server Actions** — Registration and other mutations use Next.js Server Actions.
- **JWT Sessions** — Auth.js with JWT strategy and Prisma adapter.
- **Prisma + PG Adapter** — Prisma 7 uses the `@prisma/adapter-pg` driver adapter pattern.

## Security Considerations

- All API routes verify the authenticated session before accessing data.
- Passwords are hashed with bcrypt (cost factor 10).
- Tree access enforces ownership and collaborator role checks.
- Environment secrets are never exposed to the client.
- Security headers (X-Content-Type-Options, X-Frame-Options, X-XSS-Protection) are applied via `vercel.json`.
- The `.env*` pattern is listed in `.gitignore` to prevent accidental commits.

## Known Limitations & Status

- Google OAuth sign-in requires `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to be configured.
- The Greetings Studio canvas export uses `html-to-image` which may not render custom fonts in all browsers.
- Tests are unit/integration tests for specific utilities; no end-to-end test suite currently exists.
- The `@ducanh2912/next-pwa` package requires the `--webpack` build flag (already configured).

## License

MIT
