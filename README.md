# Huurbaken

Bilingual (**NL / EN**) lead-generation web application for **Huurbaken**, a direct buyer of rented residential homes and investment buildings.

- **Repository:** [https://github.com/devabunayem/huurbaken](https://github.com/devabunayem/huurbaken)
- **Live URL:** _TODO_

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) + TypeScript (strict) |
| Styling | Tailwind CSS v4 + `clsx` + `tailwind-merge` |
| Animation | Framer Motion |
| i18n | `next-intl` (`nl` default, `en`; `/nl` and `/en` prefixes) |
| Forms & Validation | React Hook Form + Zod + `@hookform/resolvers` |
| Backend & Email | Supabase (`@supabase/supabase-js`, `@supabase/ssr`) + Resend |
| Icons | `lucide-react` |
| Tooling | ESLint + Prettier |

---

## Localized Routes

| Purpose | Dutch (`/nl`) | English (`/en`) |
| --- | --- | --- |
| Home | `/nl` | `/en` |
| Sell / Valuation | `/nl/verkopen` | `/en/sell` |
| Thank You | `/nl/bedankt` | `/en/thanks` |
| About Us | `/nl/over-ons` | `/en/about` |
| Contact | `/nl/contact` | `/en/contact` |
| Privacy | `/nl/privacy` | `/en/privacy` |

Admin (`/admin`, `/admin/login`) and API (`/api/leads`) routes are excluded from locale routing.

---

## Getting Started

```bash
git clone https://github.com/devabunayem/huurbaken.git
cd huurbaken
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000/nl](http://localhost:3000/nl) or [http://localhost:3000/en](http://localhost:3000/en).

### Scripts

- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm run start` — Start production server
- `npm run lint` — Run ESLint

---

## Environment Variables

Copy `.env.example` to `.env.local` and configure:

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-only) |
| `RESEND_API_KEY` | Resend API key for lead notifications |
| `LEAD_NOTIFY_EMAIL` | Recipient email for incoming leads |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (e.g. `https://huurbaken.nl`) |

---

## Database Setup

Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor to create the `leads` table and Row Level Security (RLS) policies:
- Public `INSERT` enabled for lead submissions
- `SELECT` and `UPDATE` restricted to authenticated users

---

## Folder Structure

```text
src/
  app/
    [locale]/        # Localized public routes
    admin/           # Admin routes (/admin, /admin/login)
    api/leads/       # Lead submission API route
  components/
    ui/              # Base UI primitives
    layout/          # Header, Footer, LanguageSwitch
    sections/        # Page sections
    forms/           # Lead & contact forms
  i18n/              # next-intl routing, request config, navigation helpers
  lib/
    supabase/        # Browser & server Supabase clients
    validations/     # Zod schemas
  messages/          # nl.json, en.json
  proxy.ts           # Locale routing proxy (excludes /admin, /api, static files)
public/
  brand/             # Logos, favicons, manifest
  images/            # Stock photos (WebP)
supabase/
  schema.sql         # Leads table & RLS policies
docs/                # Project documentation / SRS
```

---

## Brand

- **Photos:** Photos are generated or licensed test assets; all people are fictional.
- **Logo & Icons (`public/brand/`):** `logo.png`, `favicon.svg`, `favicon.ico`, `favicon-96x96.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `site.webmanifest`
- **Color Palette:**
  - `twilight`: `#03045E` (dark base: hero, footer, headings)
  - `teal`: `#0077B6` (primary: buttons, links on light background)
  - `surf`: `#00B4D8` (accent: highlights on dark background)
  - `cyan-100`: `#CAF0F8` (light surface: sections, cards)
  - `cyan-50`: `#F4FCFE` (page background)
- **Typography:**
  - Headings: `Fraunces` (weights 500–700, `--font-heading`)
  - Body: `Inter` (`--font-body`)


---

## Admin Area (`/admin` & `/admin/login`)

The internal lead-management dashboard uses Supabase Auth + Row Level Security (RLS) so only users with `app_metadata.role = 'admin'` can read, update, or delete leads.

### 1. Apply Database Schema & RLS
Run [`supabase/schema.sql`](supabase/schema.sql) in your Supabase **SQL Editor**. This creates/updates `public.leads`, creates `public.lead_events`, adds indexes, and enforces admin-only RLS policies (with zero `anon` policies; public `/sell` submissions insert via `SUPABASE_SERVICE_ROLE_KEY` in `/api/leads`).

### 2. Disable Public Sign-ups & Create the Admin User
1. In **Supabase Dashboard → Authentication → Sign In / Providers → Email**, turn **off** *Allow new users to sign up*.
2. Under **Authentication → Users → Add user**, create your admin account with email + password.
3. Grant the `admin` role in **SQL Editor**:
   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
   where email = 'admin@huurbaken.nl';
   ```

### 3. Optional Fictional Demo Data
> **Note:** Demo data generated by `scripts/seed-demo.ts` is strictly fictional (`example.com` emails, `06-0000xxxx` test phones, `source = 'demo'`).

```bash
npx tsx scripts/seed-demo.ts   # Insert 40 fictional leads
npx tsx scripts/clear-demo.ts  # Remove all demo leads
```


---

## Backend and Security

- **Architecture**: Next.js 16 App Router handles localized public routes (`/nl`, `/en`), `/api/leads` (`POST` only), and the protected `/admin` control room backed by MongoDB Atlas (`leads`, `lead_events`, `rate_limits` collections).
- **Form Flow**: `/sell` (`/nl/verkopen`) validates inputs client-side and server-side with a shared Zod schema (`src/lib/validations/lead.ts`), normalizes postcodes, computes indicative estimates server-side (`src/lib/estimate.ts`), enforces honeypot + MongoDB IP rate-limiting (5/hour), generates unique `HB-XXXXXX` references, and redirects to `/thanks?ref=...`.
- **Auth & Access**: `/admin` and `/api/admin/*` are protected by `src/proxy.ts` and server-side `requireAdmin()` / `requireAdminApi()` using HMAC-SHA256 signed `httpOnly` cookies (`ADMIN_SESSION_SECRET`) and rate-limited login (5 attempts / 15 min).
- **Demo Data**: Run `npm run seed:demo` to insert 40 fictional leads (`source = 'demo'`) and `npm run clear:demo` to remove them.
- **Note**: *No emails are sent (demo project). Submissions appear in the admin dashboard. Demo data is fictional.*

### Environment Variables

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string (server-only) |
| `MONGODB_DB` | Database name (default `huurbaken`) |
| `ADMIN_EMAIL` | Authorized admin login email |
| `ADMIN_PASSWORD` | Authorized admin login password |
| `ADMIN_SESSION_SECRET` | 32+ char hex secret for signing session cookies |
| `RATE_LIMIT_SALT` | 32+ char hex salt for hashing rate-limit IPs |
| `NEXT_PUBLIC_SITE_URL` | Public site URL (`http://localhost:3000` locally) |
