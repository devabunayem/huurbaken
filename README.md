# Huurbaken

Bilingual (**NL / EN**) lead-generation web application and internal control room for **Huurbaken**, a direct buyer of rented residential homes and investment buildings.

- **Repository:** [https://github.com/devabunayem/huurbaken](https://github.com/devabunayem/huurbaken)
- **Live URL:** [https://huurbaken-sepia.vercel.app](https://huurbaken-sepia.vercel.app)

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) + TypeScript (strict) |
| Styling | Tailwind CSS v4 + `clsx` + `tailwind-merge` |
| Animation | Framer Motion + Lenis |
| i18n | `next-intl` (`nl` default, `en`; `/nl` and `/en` prefixes) |
| Forms & Validation | React Hook Form + Zod + `@hookform/resolvers` |
| Database & API | MongoDB Atlas (`mongodb`) + Next.js Route Handlers / Express.js (`server/`) |
| Admin UI | `@tanstack/react-table`, `recharts`, `date-fns`, `sonner` |
| Icons | `lucide-react`, `@hugeicons/react` |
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

Admin (`/admin`, `/admin/login`) and API (`/api/leads`, `/api/admin/*`) routes are excluded from locale routing.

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

- `npm run dev` — Start Next.js development server
- `npm run dev:api` — Start Express.js JWT backend (`server/index.ts`)
- `npm run build` — Production build
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
- `npm run seed:demo` — Insert 40 fictional demo leads (`source = 'demo'`)
- `npm run clear:demo` — Remove all demo leads

---

## Brand Identity

- **Photos:** Photos are generated or licensed test assets; all people are fictional.
- **Logo & Icons (`public/brand/`):** `logo-full.svg`, `logo-icon.svg`, `logo-white.svg`, `favicon.svg`, `logo.png`, `favicon.ico`, `favicon-96x96.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `site.webmanifest`
- **Color Palette:**
  - `twilight`: `#03045E` (dark base: hero, footer, headings)
  - `teal`: `#0077B6` (primary: buttons, links on light background)
  - `surf`: `#00B4D8` (accent: highlights on dark background)
  - `cyan-100`: `#CAF0F8` (light surface: sections, cards)
  - `cyan-50`: `#F4FCFE` (page background)
- **Typography:**
  - Headings: `Instrument Serif` (weight 400, normal & italic, `--font-heading`)
  - Body: `Inter` (`--font-body`)

---

## Backend, Security & Admin (`/admin`)

- **Form Flow**: `/sell` (`/nl/verkopen`) validates inputs client-side and server-side with a shared Zod schema (`src/lib/validations/lead.ts`), normalizes postcodes, computes indicative estimates server-side (`src/lib/estimate.ts`), enforces honeypot + MongoDB IP rate-limiting (5/hour), generates unique `HB-XXXXXX` references, and redirects to `/thanks?ref=...`.
- **Auth & Access**: `/admin` and `/api/admin/*` are protected by `src/proxy.ts` and server-side `requireAdmin()` / `requireAdminApi()` using HMAC-SHA256 signed `httpOnly` cookies (`ADMIN_SESSION_SECRET`) and rate-limited login (5 attempts / 15 min).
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
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (`https://huurbaken-sepia.vercel.app`) |
