# Jazet

> Premium AI-powered custom traditional clothing — a product of **Jaze Clothing**, Zaria.

Jazet is a fully contactless platform for designing, fitting, and ordering bespoke traditional Nigerian garments. Customers design with an AI stylist, get measured via a live body scan, preview themselves wearing the finished garment, and receive it at their door — all without visiting a tailor.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Database Schema](#database-schema)
- [Architecture](#architecture)

---

## Overview

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL 16 via Prisma ORM |
| AI Design | Anthropic Claude (`claude-opus-4-6`) |
| Body Scan | TensorFlow.js — MoveNet SinglePose Thunder |
| Virtual Try-On | Replicate — IDM-VTON model |
| Payments | Paystack |
| Notifications | WhatsApp Business API (Meta Graph API) |
| Monorepo | Turborepo + pnpm workspaces |
| Cache | Redis 7 |

---

## Features

### AI Design Studio
- **Chat with AI stylist** — conversational design flow powered by Claude. The assistant recommends fabrics, embroidery styles, and silhouettes and updates a live garment preview in real time.
- **Style quiz** — 5-question quiz that generates a complete design configuration.
- **Inspiration board** — browse curated outfit cards, like the ones that resonate, and let the AI synthesise a cohesive design from your selections.

### AI Body Measurement
- **Live scan** — TensorFlow.js + MoveNet detects 17 body keypoints from a webcam feed and calculates 10 garment measurements: chest, waist, hips, shoulders, sleeve length, neck, thigh, inseam, torso, and height.
- **Photo upload** — static image fallback for the scan flow.
- **Manual entry** — direct measurement input with cm / inch toggle.
- **Measurement Passport** — measurements are stored and reused across every future order. Family profiles allow measurements to be saved for other people.

### Virtual Try-On
- Submits the user's photo and design spec to the **IDM-VTON** model on Replicate.
- Falls back to SDXL garment-only rendering when no user photo is available.
- Non-blocking — the API returns a `predictionId` immediately; the frontend polls every 3 seconds (max 2 minutes).
- Reveal animation: gold-thread SVG sewing loader → curtain reveal → rendered image.

### Checkout & Orders
- Dynamic pricing with fabric and embroidery surcharges.
- Paystack hosted checkout with reference-based verification on return.
- Loyalty points: 1 point per ₦100 spent, four tiers (Bronze → Silver → Gold → Platinum).
- Order tracking with live production stage timeline: Paid → In Production (Cut → Sewn → QC → Ready) → Shipped → Delivered.

### Tailor Portal
- Dedicated dashboard for assigned tailors showing their full order queue.
- One-tap stage advancement with colour-coded deadline urgency (red ≤ 3 days, amber ≤ 7 days).
- Earnings display at 60% commission of order value.

### Notifications
- WhatsApp messages at every key event: order confirmed, production started, quality check passed, shipped, delivered.
- Occasion reminders: users save upcoming events (wedding, ceremony, etc.) and receive a WhatsApp nudge in advance.
- Graceful no-op when WhatsApp credentials are not configured — never blocks the main flow.

### Auth
- JWT in HttpOnly cookies — 15-minute access token + 7-day refresh token.
- OTP email verification on registration.
- Forgot password / reset password via OTP.
- Silent 401 interception with automatic token refresh and request retry.

---

## Tech Stack

```
apps/
  api/        Express + TypeScript — REST API
  web/        Next.js 14 — customer-facing frontend

packages/
  database/   Prisma schema, migrations, seed
```

### Frontend
- **Next.js 14** App Router — Server Components where static, Client Components for interactive pages
- **TypeScript** strict mode throughout
- **Tailwind CSS** with a custom luxury design token system (obsidian, gold, ivory palette)
- **Framer Motion** — page transitions, garment silhouette animations, curtain reveal
- **Zustand** — `useAuthStore`, `useMeasurementStore`, `useDesignStore`, `useOrderStore`
- **Cinzel / Cormorant Garamond / Inter** — three-tier typographic hierarchy

### Backend
- **Express 4** — modular routers per domain
- **Prisma 6** — type-safe database client with auto-generated types
- **Zod** — request body validation on every route
- **bcryptjs + jsonwebtoken** — password hashing and token signing
- **Helmet + cors + express-rate-limit** — security baseline

### External Services

| Service | Purpose | Required for dev? |
|---|---|---|
| Anthropic API | AI stylist, quiz generation, inspiration analysis | No — routes degrade gracefully |
| Replicate | IDM-VTON virtual try-on | No — fallback SDXL render |
| Paystack | Payment initiation and verification | No — order creation still works |
| WhatsApp Business API | Order and occasion notifications | No — logs to console |

---

## Project Structure

```
jazet/
├── apps/
│   ├── api/
│   │   └── src/
│   │       ├── index.ts              # Express entry, all routers mounted
│   │       ├── lib/
│   │       │   ├── env.ts            # Typed env validation (Zod)
│   │       │   └── response.ts       # ok() / fail() helpers
│   │       ├── middleware/
│   │       │   ├── auth.ts           # requireAuth — JWT cookie guard
│   │       │   └── errorHandler.ts
│   │       ├── routes/
│   │       │   ├── auth.ts
│   │       │   ├── measurements.ts
│   │       │   ├── designs.ts
│   │       │   ├── tryon.ts
│   │       │   ├── orders.ts         # includes payment endpoints
│   │       │   ├── occasions.ts
│   │       │   └── tailor.ts
│   │       └── services/
│   │           ├── auth.service.ts
│   │           ├── measurement.service.ts
│   │           ├── design.service.ts
│   │           ├── ai.service.ts     # Claude integration
│   │           ├── tryon.service.ts  # Replicate integration
│   │           ├── order.service.ts
│   │           ├── payment.service.ts
│   │           └── notification.service.ts
│   │
│   └── web/
│       └── src/
│           ├── app/
│           │   ├── page.tsx          # Homepage
│           │   ├── about/            # About Jazet / Jaze Clothing
│           │   ├── auth/             # login, signup, verify, forgot-password
│           │   ├── design/           # hub, chat, quiz, inspiration, preview
│           │   ├── measure/          # scan, photo, manual, review
│           │   ├── tryon/            # virtual try-on
│           │   ├── checkout/         # summary, success
│           │   ├── orders/           # list, detail with timeline
│           │   ├── profile/          # profile, occasions
│           │   └── tailor/           # tailor dashboard
│           ├── components/
│           │   ├── layout/           # Navigation, Footer, CustomCursor, PageTransition
│           │   ├── design/           # GarmentSilhouette, TryOnLoader, TryOnReveal
│           │   └── ui/               # Toast, shared primitives
│           ├── store/                # Zustand stores
│           ├── lib/
│           │   ├── api.ts            # Axios instance + auth helpers
│           │   └── fonts.ts          # next/font configuration
│           └── services/
│               └── measurement.ts    # TF.js body keypoint extraction
│
└── packages/
    └── database/
        ├── prisma/
        │   ├── schema.prisma
        │   ├── seed.ts               # Garments, fabrics, demo tailor
        │   └── migrations/
        └── src/
            └── index.ts              # Re-exports PrismaClient
```

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 20
- **pnpm** ≥ 9
- **Docker Desktop**

### 1. Clone and install

```bash
git clone https://github.com/JumareKenz/Jazet.git
cd Jazet
pnpm install
```

### 2. Configure environment

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

Open `apps/api/.env` and set at minimum:

```env
JWT_SECRET=any-random-string-at-least-32-characters
JWT_REFRESH_SECRET=another-random-string-at-least-32-characters
```

All third-party keys (Anthropic, Replicate, Paystack, WhatsApp) are optional for local development.

### 3. Start the database

```bash
docker compose up -d
```

Starts **PostgreSQL 16** on port `5432` and **Redis 7** on port `6379`.

### 4. Migrate and seed

```bash
DATABASE_URL="postgresql://jazet:jazet_dev_password@localhost:5432/jazet" \
  pnpm --filter @jazet/database prisma migrate dev

DATABASE_URL="postgresql://jazet:jazet_dev_password@localhost:5432/jazet" \
  pnpm --filter @jazet/database db:seed
```

### 5. Start dev servers

```bash
# Terminal 1 — API on http://localhost:4000
pnpm --filter @jazet/api dev

# Terminal 2 — Web on http://localhost:3000
pnpm --filter @jazet/web dev
```

Verify the API is up:

```bash
curl http://localhost:4000/health
# {"status":"ok","service":"jazet-api"}
```

Open `http://localhost:3000` and sign up to begin testing the full flow.

---

## Environment Variables

### `apps/api/.env`

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `REDIS_URL` | Yes | Redis connection string |
| `JWT_SECRET` | Yes | Access token signing secret (≥ 32 chars) |
| `JWT_REFRESH_SECRET` | Yes | Refresh token signing secret (≥ 32 chars) |
| `JWT_EXPIRY` | No | Access token TTL — default `15m` |
| `JWT_REFRESH_EXPIRY` | No | Refresh token TTL — default `7d` |
| `FRONTEND_URL` | Yes | e.g. `http://localhost:3000` |
| `PORT` | No | API port — default `4000` |
| `ANTHROPIC_API_KEY` | No | Powers AI stylist and design generation |
| `REPLICATE_API_TOKEN` | No | Powers virtual try-on rendering |
| `PAYSTACK_SECRET_KEY` | No | Payment initiation and verification |
| `WHATSAPP_API_TOKEN` | No | WhatsApp Business Cloud API token |
| `WHATSAPP_PHONE_NUMBER_ID` | No | WhatsApp sender phone number ID |

### `apps/web/.env`

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | API base URL — e.g. `http://localhost:4000` |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | No | Paystack public key for the frontend |

---

## API Reference

All routes are prefixed `/api/v1`. All authenticated routes require the `jazet_token` HttpOnly cookie set at login.

### Auth — `/auth`

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/register` | — | Create account, send OTP |
| POST | `/login` | — | Sign in, set HttpOnly cookies |
| POST | `/logout` | Yes | Clear auth cookies |
| GET | `/me` | Yes | Get authenticated user |
| POST | `/verify-otp` | — | Verify email / phone / reset OTP |
| POST | `/forgot-password` | — | Request reset OTP |
| POST | `/reset-password` | — | Set new password with token |
| POST | `/refresh` | — | Rotate access token via refresh cookie |

### Measurements — `/measurements`

| Method | Path | Description |
|---|---|---|
| GET | `/me` | Get measurement passport |
| POST | `/` | Create passport from scan data |
| PUT | `/me` | Update measurements |
| GET | `/me/passport` | Full passport + family profiles |
| POST | `/family` | Add family member profile |
| DELETE | `/family/:id` | Remove family profile |

### Designs — `/designs`

| Method | Path | Description |
|---|---|---|
| GET | `/` | List saved designs |
| POST | `/` | Save a design |
| GET | `/:id` | Get single design |
| PUT | `/:id` | Update design config |
| DELETE | `/:id` | Delete design |
| GET | `/garments` | List garment templates |
| POST | `/ai/chat` | AI stylist message |
| POST | `/ai/quiz` | Generate design from quiz answers |
| POST | `/ai/inspiration` | Generate design from liked outfits |

### Try-On — `/tryon`

| Method | Path | Description |
|---|---|---|
| POST | `/generate` | Start prediction — returns `predictionId` |
| GET | `/status/:predictionId` | Poll prediction status |
| GET | `/renders/:designId` | List previous renders |

### Orders — `/orders`

| Method | Path | Description |
|---|---|---|
| GET | `/` | List user orders |
| GET | `/:id` | Order detail |
| GET | `/pricing/:designId` | Pricing breakdown |
| POST | `/` | Create order + Paystack init |
| POST | `/verify-payment` | Verify Paystack reference |

### Occasions — `/occasions`

| Method | Path | Description |
|---|---|---|
| GET | `/` | List occasions |
| POST | `/` | Create occasion |
| DELETE | `/:id` | Delete occasion |

### Tailor — `/tailor`

| Method | Path | Description |
|---|---|---|
| GET | `/orders` | Tailor's assigned orders |
| GET | `/orders/:id` | Single assigned order |
| PATCH | `/orders/:id/stage` | Advance production stage |

---

## Database Schema

```
User
 ├── MeasurementPassport  (1:1)
 │    └── FamilyProfile   (1:many)
 ├── Design               (1:many)
 │    └── TryOnRender     (1:many)
 ├── Order                (1:many)
 │    └── TrackingEvent   (1:many)
 └── Occasion             (1:many)

Tailor
 └── Order                (1:many, via tailorId)

GarmentTemplate
 └── Design               (1:many, via garmentId)
```

**Order status flow:**

```
PENDING → PAID → IN_PRODUCTION → QUALITY_CHECK → SHIPPED → DELIVERED
                      │
               productionStage:
               CUT → SEWN → QUALITY_CHECK → READY
```

---

## Architecture

```
Browser
  │  HTTPS
  ▼
Next.js  (port 3000)
  │  HTTP  withCredentials
  ▼
Express API  (port 4000)
  ├── JWT middleware ── HttpOnly cookie
  ├── Prisma ────────── PostgreSQL 16
  ├── Anthropic SDK ─── Claude claude-opus-4-6
  ├── Replicate HTTP ── IDM-VTON / SDXL
  ├── Paystack HTTP ─── Payment gateway
  └── WhatsApp API ──── Meta Graph API v18
```

**Key design decisions:**

- **Fire-and-forget notifications** — WhatsApp calls are never awaited in the critical path. A failure logs to console and never surfaces to the user.
- **Non-blocking try-on** — Replicate predictions take 15–30 seconds. The API returns `predictionId` immediately; the client polls `/tryon/status/:id` every 3 seconds with a 2-minute timeout.
- **Cookie auth** — HttpOnly cookies prevent XSS token theft. A 401 interceptor in `api.ts` silently refreshes the access token and retries the original request transparently.
- **Dynamic server-side pricing** — prices are computed at order creation and at the preview endpoint. Fabric and embroidery surcharges are additive; express delivery adds a flat fee.
- **pnpm hoisting** — `tailwindcss`, `postcss`, and `autoprefixer` are hoisted to the root `node_modules` via `.npmrc` so Next.js can resolve them during CSS compilation in a strict pnpm workspace.

---

*Jazet is a product of Jaze Clothing — Zaria, Kaduna State, Nigeria.*
