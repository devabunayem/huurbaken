# Huurbaken

Bilingual (NL/EN) lead-generation website for direct acquisition of rented residential properties and buildings.

- **Live URL:** TODO
- **Repository:** TODO

## Stack

- Next.js (App Router) + TypeScript (strict)
- Tailwind CSS v4 + Framer Motion
- next-intl (`nl` default, `en`; `/nl` and `/en` prefixes with localized pathnames)
- React Hook Form + Zod + `@hookform/resolvers`
- Supabase (`@supabase/supabase-js`, `@supabase/ssr`) + Resend
- ESLint + Prettier

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Available scripts:

- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm run start` — Start production server
- `npm run lint` — Run ESLint

## Environment Variables

See `.env.example`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `RESEND_API_KEY`
- `LEAD_NOTIFY_EMAIL`
- `NEXT_PUBLIC_SITE_URL`

## Folder Map

```text
src/
  app/
    [locale]/        # Localized public routes (/, /verkopen|/sell, /bedankt|/thanks, /over-ons|/about, /contact, /privacy)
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

## Brand

- **Logo & Icons (`public/brand/`):** `logo.png`, `favicon.svg`, `favicon.ico`, `favicon-96x96.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `site.webmanifest`
- **Colors:**
  - `twilight`: `#03045E` (dark base: hero, footer, headings)
  - `teal`: `#0077B6` (primary: buttons, links on light background)
  - `surf`: `#00B4D8` (accent: highlights on dark background)
  - `cyan-100`: `#CAF0F8` (light surface: sections, cards)
  - `cyan-50`: `#F4FCFE` (page background)
- **Fonts:**
  - Headings: `Fraunces` (weights 500–700, `--font-heading`)
  - Body: `Inter` (`--font-body`)
