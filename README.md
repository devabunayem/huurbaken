<div align="center">
  <img src="public/brand/logo-full.svg" alt="Huurbaken logo" height="64" />

  # Huurbaken

  **Sell your rented property without ending the tenancy.**

  A bilingual (Dutch + English) lead-generation website and a private admin control room, built for the Marstark 24-Hour Build Challenge.

  [Live Demo](https://huurbaken-sepia.vercel.app/) · [Repository](https://github.com/devabunayem/huurbaken)

  <br />
  <img src="https://skillicons.dev/icons?i=nextjs,react,ts,tailwind,mongodb,nodejs,express,vercel,github&perline=9" alt="Tech stack icons" />
  <br /><br />

  ![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
  ![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
  ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
  ![Tailwind](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
  ![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)
  ![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?style=flat-square&logo=framer&logoColor=white)
  ![Zod](https://img.shields.io/badge/Zod-3E67B1?style=flat-square&logo=zod&logoColor=white)
  ![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)
</div>

> **Note:** Huurbaken is a fictional company made for a hiring challenge. All names, numbers, people and properties are test data. No emails are sent (demo project).

## Table of contents

- [1. Overview](#1-overview)
- [2. Brand kit (for the submission)](#2-brand-kit)
- [3. Color psychology: why I chose these colors](#3-color-psychology)
- [4. Font psychology: why I chose these fonts](#4-font-psychology)
- [5. What I built](#5-what-i-built)
- [6. Pages](#6-pages)
- [7. How it works](#7-how-it-works)
- [8. Tech stack](#8-tech-stack)
- [9. Security](#9-security)
- [10. Project structure](#10-project-structure)
- [11. Getting started](#11-getting-started)
- [12. Credits](#12-credits)

---

## 1. Overview

Huurbaken is a company that buys rented homes and buildings directly from their owners, while the tenant stays in place. The name is Dutch: *huur* (rent) + *baken* (beacon).

The main goal of the site is simple: a property owner leaves their details, so Huurbaken can contact them.

I designed the whole site around one idea: **a lit window at blue hour**. It says: someone lives here, and that does not have to change.

| Item | Value |
| --- | --- |
| Live site | https://huurbaken-sepia.vercel.app |
| Repository | https://github.com/devabunayem/huurbaken |
| Languages | Dutch (`/nl`) and English (`/en`) with a working switch |
| Hosting | Vercel (Next.js App Router) + MongoDB Atlas |
| Admin demo access | Credentials are sent privately in the submission email, never stored in this repo |

---

## 2. Brand kit

| Item | Value |
| --- | --- |
| Logo files | `public/brand/logo-full.svg` · `public/brand/logo-icon.svg` · `public/brand/logo-white.svg` |
| Favicon set | `public/brand/favicon.svg` · `favicon.ico` · `favicon-96x96.png` · `apple-touch-icon.png` · `icon-192.png` · `icon-512.png` · `site.webmanifest` |
| Heading font | `Instrument Serif` (regular + italic) |
| Body font | `Inter` |
| Logo shades | `#000752` (navy) and `#00A5D9` (beacon dot). White version: `#FFFFFF` + `#00A5D9` |

### Color palette

| Swatch | Name | Hex | Role |
| --- | --- | --- | --- |
| ![Twilight](https://placehold.co/56x22/03045E/03045E.png) | **Twilight** | `#03045E` | Text, headings, dark sections, footer, admin sidebar |
| ![White](https://placehold.co/56x22/FFFFFF/FFFFFF.png) | **White** | `#FFFFFF` | Page background, cards |
| ![Teal](https://placehold.co/56x22/0077B6/0077B6.png) | **Teal** | `#0077B6` | Buttons, links, active states |
| ![Cyan 50](https://placehold.co/56x22/F4FCFE/F4FCFE.png) | **Cyan 50** | `#F4FCFE` | Soft section background, admin background |
| ![Cyan 100](https://placehold.co/56x22/CAF0F8/CAF0F8.png) | **Cyan 100** | `#CAF0F8` | Cards, surfaces, "New" status chip |
| ![Surf](https://placehold.co/56x22/00B4D8/00B4D8.png) | **Surf** | `#00B4D8` | Small accent, only on dark backgrounds (the beacon) |

---

## 3. Color psychology

> **A small honest note:** color feelings are general habits of the mind, not strict laws. They change by culture and by person. I use them as design reasons, then I check them with real contrast numbers.

### The big picture: how much of each color I used

This is the share of color tokens in my code (a good guide to how much each color shows up, not an exact count of screen pixels).

| Color | Share in code | In one sentence |
| --- | --- | --- |
| **Twilight `#03045E`** | ~51.6% | The voice of the site. Most text and the big dark areas. |
| **White `#FFFFFF`** | ~22.4% | The space to breathe. Clean pages and cards. |
| **Teal `#0077B6`** | ~13.2% | The "click here" color. |
| **Cyan 50 `#F4FCFE`** | ~4.4% | A very soft calm background. |
| **Cyan 100 `#CAF0F8`** | ~4.4% | A soft surface for cards and chips. |
| **Surf `#00B4D8`** | ~4.0% | A tiny spark. Used rarely on purpose. |

The short story: about half of the site is deep navy, a quarter is white, a seventh is teal, and only a pinch is bright. I did this on purpose. Calm and trust should be the main feeling. Energy should be a small spark, not a shout.

- **Twilight `#03045E` · the most used color (~51.6%)**
  - *Why I chose it.* Selling a home is a big, emotional and money-related decision. People who sell want to feel safe before they do anything else. Deep blue is often linked with trust, stability and calm. We see it in banks, law firms and insurance. I wanted the owner to feel: "these people are serious, and I am in safe hands."
  - *Why it looks like twilight, not black.* Pure black can feel cold, hard and distant. Deep navy has the same strength, but it feels warmer, like the evening sky over a canal. It also matches my main image idea: blue hour, when the lit windows start to glow.
  - *Why I used it so much.* It carries all the text and the dark sections. When most of the page speaks in one steady, quiet color, the whole site feels consistent, serious and calm. A stable main color is what makes people feel they can trust a company.
- **White `#FFFFFF` · the space to breathe (~22.4%)**
  - *Why I chose it.* White feels clear, honest and open. For a company that says "no hidden steps, no agent in between", I wanted the page to feel transparent.
  - *Why this amount.* White is also empty space, and empty space is calm. It lets the numbers, promises and forms stand out. A premium feel often comes from less on the screen, not more.
- **Teal `#0077B6` · the action color (~13.2%)**
  - *Why I chose it.* Teal is blue with a little green in it. Blue gives trust. The green side adds a feeling of clarity and openness, like clean water. The Netherlands is a country of water and canals, so this color also feels local and natural.
  - *Why I use it only for actions.* I use teal for buttons, links and active states. When one color always means "you can click here", people learn it quickly and feel in control.
  - *Why not more.* At about 13%, it guides the eye without taking over. If everything is teal, nothing is important.
- **Cyan 50 `#F4FCFE` and Cyan 100 `#CAF0F8` · calm air (~8.8% together)**
  - *Why I chose them.* Very pale blue feels like fresh air and clear sky. It is softer than pure white, so it is easier on the eyes and less harsh to read for a long time.
  - *Why this amount.* I use them to separate sections and to make cards, without drawing heavy lines. Small amount, big effect: the page changes mood from section to section, but it never feels busy.
- **Surf `#00B4D8` · the beacon spark (~4.0%)**
  - *Why I chose it.* Surf is the brightest blue. It is the color of the beacon: the little cyan dot in my logo and the light in the window. Bright colors pull the eye fast, so people feel "look here".
  - *Why I use it so little.* This is the most important rule: a highlight only works when it is rare. If I used surf everywhere, nothing would stand out.
  - *Why only on dark backgrounds.* On white, surf is too light to read well (contrast 2.5:1, which is not enough). On twilight it is strong (7.2:1). So I only use it as a spark on dark areas.

### Warm colors: only where meaning needs them

The public brand has no warm color on purpose. The only warm light is in the photography: the glowing windows in the hero image. Warm light next to cool blue feels human, like a home with a person inside.

In the admin dashboard, I use two soft meaning colors for lead status, because staff must understand them at a glance:

| Status | Colors | Meaning |
| --- | --- | --- |
| New | `#CAF0F8` / `#03045E` / dot `#00B4D8` | A new lead (our brand blue) |
| Contacted | `#FFF1D6` / `#7A4B00` / dot `#E0A030` | Waiting, in progress (soft amber) |
| Closed | `#E3F4EA` / `#14532D` / dot `#2F9E63` | Done (soft green) |

Amber and green are used only here, because people already know the "waiting = amber, done = green" idea. Every chip has a dot + text, so it never depends on color alone.

### Colors I did NOT use, and why

| Color | Why I avoided it |
| --- | --- |
| Red / orange / yellow | They feel like urgency and "WE BUY HOUSES FAST" billboards. That feels pushy and stressful. My owners are worried enough already. |
| Green as the main color | It feels like banks, "cash" or eco brands, and many property sites already use it. |
| Black + gold | It feels luxury, cold and exclusive. My audience is ordinary owners, not collectors. |
| Purple / pink | These send the wrong signal for a serious money decision. |
| Grey only | It is safe but forgettable. It has no feeling. |

### Accessibility check (WCAG contrast)

Good feelings are not enough. People must be able to read the site.

| Color pair | Contrast | Result |
| --- | --- | --- |
| Twilight on Cyan 50 | 17.1 : 1 | AAA |
| White on Twilight | 17.8 : 1 | AAA |
| Twilight on Cyan 100 | 14.7 : 1 | AAA |
| Surf on Twilight | 7.2 : 1 | AAA |
| White on Teal (buttons) | 4.9 : 1 | AA |
| Teal on Cyan 50 (links) | 4.7 : 1 | AA |
| Surf on White | 2.5 : 1 | Not allowed, so I never use it this way |

---

## 4. Font psychology

I use two fonts only. One speaks to the heart. One speaks to the head.

| | Font | Where I use it | The feeling |
| --- | --- | --- | --- |
| **Heart** | `Instrument Serif` (regular + italic) | Big headings (H1/H2), big numbers, display titles | Human, warm, crafted, premium |
| **Head** | `Inter` | Paragraphs, forms, buttons, tables, admin | Clear, modern, honest, easy |

- **Instrument Serif · for the promise**
  - *Why I chose it.* Serif letters have small "feet" and carry the feeling of print, books and old craft. For me, they feel like old Dutch house signs and gables: tradition, care and quality. People often read serif headlines as thoughtful and trustworthy, and that suits a decision about a home.
  - *Why only one weight (regular).* I kept it light on purpose. A heavy bold font feels loud and pushy. A light, elegant serif feels calm and confident, which is the voice I want: "We are not rushing you."
  - *Why I use italic.* In a headline I put the emotional part in italic, for example *"without ending the tenancy"*. The change of shape works like a change of voice: the part that matters most to the owner gets a softer, more personal tone.
  - *Why big numbers are in this font too.* Numbers like `142+` and `100%` look like figures in a magazine. They feel important and trusted, not like cold dashboard data.
  - *Why I do NOT use it for body text.* A fine, high-contrast serif gets hard to read at small sizes on screens. So it stays only where the text is large.
- **Inter · for the proof**
  - *Why I chose it.* Inter is a clean sans-serif made for screens. It is neutral and very easy to read. Sans-serif says clear, modern and honest: just the facts. When the content is conditions, prices, forms and tables, I want the font to step out of the way.
  - *Why I use it for most of the text.* Reading speed and trust are more important than decoration here. A person who is filling in a form should never struggle to read a label.
  - *Why it is good for numbers.* Inter has equal-width digits, so money and rent amounts line up neatly in tables. Neat numbers feel accurate, and accuracy feels trustworthy.

### Why the two fonts work together

Serif for emotion and promise. Sans for facts and action. The heading makes the owner feel safe. The body text lets them check that it is true.

I keep the serif rare (only big text). If everything were serif, the site would feel old and slow. If everything were sans, it would feel like a generic template. The pair gives me both: warm and clear.

### Fonts I did NOT use, and why

| Font style | Why I avoided it |
| --- | --- |
| Script / handwriting | Feels playful. Not serious enough for money and property. |
| Heavy bold / slab | Feels loud, shouty and pushy. |
| Very common editorial serifs | Look like every real estate template. I wanted a more fresh and quiet look. |
| Only one sans everywhere | Feels like a generic SaaS site with no personality. |

Both fonts are open source (SIL OFL), loaded with `next/font/google` (self-hosted at build time, so no layout jump), with safe fallbacks: `Georgia` for headings and `system-ui` for body.

---

## 5. What I built

### Public website
- Bilingual by design: Dutch and English with a working language switch, translated routes, titles and form errors (282/282 translation keys matched)
- Scroll-expansion hero with a blue-hour canal image, clouds and a full-frame statement
- Sections: Stats (animated counters + world map), Conditions, References, How it works, Comparison table, Testimonials slider, FAQ accordion, final call to action, footer
- Smart lead form (multi-step):
  - Address auto-fill from the Dutch government PDOK Locatieserver API
  - Progress auto-saved in the browser and cleared after sending
  - Same Zod validation on client and server, messages in the visitor's language
  - Spam protection: honeypot + rate limit (5 per hour per IP)
  - Indicative offer range calculated on the server (test formula)
  - A unique reference code like `HB-XXXXXX`
- Thank-you page with the reference code and the next steps
- Branded 404 page, privacy page (GDPR/AVG), about and contact pages
- Lazy-loaded lower sections and motion that respects `prefers-reduced-motion`

### Admin control room (`/admin`)
- Private login with a signed, `httpOnly` session cookie, timing-safe check and login rate limit (5 tries per 15 minutes)
- Overview: KPI cards and charts (Recharts)
- Leads table (TanStack Table): search, filters, sorting, pagination, bulk actions
- Slide-over lead drawer: status stepper, notes with auto-save, event timeline, delete with confirmation
- CSV export that is safe against spreadsheet formula injection
- Demo data scripts: `npm run seed:demo` and `npm run clear:demo`

---

## 6. Pages

| Page | English | Dutch |
| --- | --- | --- |
| Home | `/en` | `/nl` |
| Sell / valuation form | `/en/sell` | `/nl/verkopen` |
| Thank you | `/en/thanks` | `/nl/bedankt` |
| About | `/en/about` | `/nl/over-ons` |
| Contact | `/en/contact` | `/nl/contact` |
| Privacy | `/en/privacy` | `/nl/privacy` |
| 404 | `src/app/not-found.tsx` (real 404 status) | |
| Admin login | `/admin/login` | |
| Admin dashboard | `/admin` (`?view=overview` or `?view=leads`) | |

Visiting `/` redirects to `/en`.

---

## 7. How it works

```text
Owner                          Server                          Admin
─────                          ──────                          ─────
/sell form ──POST /api/leads──▶ Zod validation (shared schema)
(PDOK autofill)                 honeypot check
                                rate limit (5/hour, hashed IP)
                                server-side estimate
                                save to MongoDB (HB-XXXXXX)
/thanks ◀──────── reference ─────┘
                                                               /admin/login ──▶ signed httpOnly cookie
                                                               /admin ◀── leads, charts, drawer, CSV
```

---

## 8. Tech stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Turbopack), React 19.3, TypeScript (strict) |
| Styling and motion | Tailwind CSS v4, Framer Motion 15, Lenis (smooth scroll), `clsx`, `tailwind-merge` |
| i18n and validation | `next-intl` 4.16, Zod 4 |
| Icons | `lucide-react`, Hugeicons |
| Database and API | MongoDB Atlas (`mongodb` 7.10), Next.js Route Handlers (`/api/leads`, `/api/admin/*`) |
| Admin UI | TanStack Table 8, Recharts 3, `date-fns` 4, Sonner |
| Hosting | Vercel |
| Optional | Local Express server in `server/` (`helmet`, `cookie-parser`, `jsonwebtoken`) |

---

## 9. Security

- Admin routes and APIs are protected by `src/proxy.ts` and server-side guards
- Session: HMAC-SHA256 signed, `httpOnly` cookie; admin responses use `Cache-Control: no-store` and `X-Robots-Tag: noindex, nofollow`
- Login: timing-safe comparison and rate limiting
- Public form: shared validation, honeypot, hashed-IP rate limit (raw IPs are never stored)
- Headers: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, CSP in report-only mode
- CSV export neutralizes cells that start with `=`, `+`, `-` or `@`
- No secrets in the repository (`.env.local` is ignored; see `.env.example`)

---

## 10. Project structure

```text
huurbaken/
├── public/
│   ├── brand/           # logos, favicons, manifest
│   └── images/          # photos, clouds, icons, CREDITS.md
├── server/              # optional local Express server
├── src/
│   ├── app/
│   │   ├── [locale]/    # public pages (nl / en)
│   │   ├── admin/       # login + dashboard
│   │   ├── api/         # /api/leads, /api/admin/*
│   │   └── not-found.tsx
│   ├── lib/
│   │   ├── validations/lead.ts   # shared Zod schema
│   │   └── estimate.ts           # server-side indicative range
│   ├── messages/        # en.json, nl.json
│   └── proxy.ts         # admin route protection
└── ...
```

---

## 11. Getting started

```bash
git clone https://github.com/devabunayem/huurbaken.git
cd huurbaken
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

### Environment variables

| Name | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `MONGODB_DB` | Database name (`huurbaken`) |
| `ADMIN_EMAIL` | Admin login email |
| `ADMIN_PASSWORD` | Admin login password |
| `ADMIN_SESSION_SECRET` | Secret used to sign the admin session cookie |
| `RATE_LIMIT_SALT` | Salt for hashing IPs in rate limiting |
| `NEXT_PUBLIC_SITE_URL` | Public site URL |

### Scripts

```bash
npm run build        # production build
npm run start        # run the production build
npm run seed:demo    # add 40 fictional demo leads
npm run clear:demo   # remove the demo leads
```

---

## 12. Credits

- **Hero photo:** Wikimedia Commons, *Colorful windows and canal houses at blue hour with water reflection in Damrak, Amsterdam, Netherlands* (cropped and color-graded). Details in `public/images/CREDITS.md`
- **Clouds, reference photos, testimonial portraits, CTA band, icons:** generated test assets. All people and properties are fictional
- **World map:** static pre-generated vector map
- **Fonts:** `Instrument Serif` and `Inter` (SIL Open Font License)

<div align="center">
  <sub>Huurbaken is a fictional company created for a hiring challenge. Designed and built by <b>Abu Nayem</b>.</sub>
</div>
