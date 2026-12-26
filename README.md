<div align="center">

# BidDrive

**Own The Apex — Native Android Vehicle Auction Platform**

A full-stack vehicle auction marketplace featuring a **Kotlin + Jetpack Compose** Android app, a **Node.js / Express 5 / PostgreSQL** backend API with transactional row-locked bidding, and an operational **React Admin Dashboard**.

[![Download APK](https://img.shields.io/badge/Download_APK-v1.0.0-FFB020?style=for-the-badge&logo=android&logoColor=black)](https://github.com/Amlan0p/Bid-Drive/releases/latest)
[![Kotlin](https://img.shields.io/badge/Kotlin_2.2-7F52FF?style=for-the-badge&logo=kotlin&logoColor=white)](https://kotlinlang.org)
[![Jetpack Compose](https://img.shields.io/badge/Jetpack_Compose-4285F4?style=for-the-badge&logo=jetpackcompose&logoColor=white)](https://developer.android.com/compose)
[![Express 5](https://img.shields.io/badge/Express_5-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL_·_Drizzle-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://orm.drizzle.team)

[Download Latest APK](https://github.com/Amlan0p/Bid-Drive/releases/latest) · [App Preview](#-app-preview) · [Features](#-key-features) · [Architecture](#-architecture) · [API](#-api-overview) · [Local Setup](#-local-setup)

<br />

<img src="docs/screenshots/app-preview.png" alt="BidDrive Android App Preview" width="100%" />

<sub><em>App UI preview composed from BidDrive's exact Compose palette, bundled fonts (Space Grotesk, Geist, JetBrains Mono), app logo, and demo vehicle photography. <a href="https://github.com/Amlan0p/Bid-Drive/releases/latest">Install the APK</a> to bid live on Android.</em></sub>

</div>

---

## Overview

**BidDrive** delivers a focused, motorsport-inspired vehicle auction experience built for reliability under concurrent bidding. Buyers browse curated Indian vehicle auctions, inspect specs and anonymized bid histories, place server-validated **INR** bids protected by PostgreSQL row locks, track leading/outbid/won/lost statuses, and manage watchlists — all backed by a type-safe **pnpm monorepo** API and OpenAPI codegen pipeline.

---

## Key Features

### Native Android App (`android/`)
- **Onboarding & Demo Access** — Welcome hero showcase (shown once via DataStore), Sign In, Sign Up (validated password strength), and one-click **Demo Login** (`demo@biddrive.app`).
- **Live & Upcoming Auction Feeds** — Browse featured, live, and upcoming vehicle lots with countdown timers, city/fuel/year/price filters, and sorting (`SearchFiltersScreen`).
- **Auction Details & Transactional Bidding** — Multi-image pager, specs & damage notes, anonymized `Bidder #0001` history, minimum-increment validation, and dedicated `BidConfirmationScreen`.
- **Lifecycle-Aware Live Polling** — `PollWhileStarted` automatically refreshes Auction Details every **5 s**, My Bids every **15 s**, and Home/Explore/Watchlist every **30 s**.
- **My Bids, Watchlist & Profile** — Track bid outcomes (`leading`, `outbid`, `won`, `lost`), save favorite lots, edit profile, and switch between `LIGHT`, `DARK`, and `SYSTEM` themes.
- **Cold-Start Friendly** — 45 s OkHttp read timeout and friendly wake-up messages tailored for Render free-tier hosting.

### Backend API (`backend/artifacts/api-server/`)
- **Concurrency-Safe Bidding** — Every bid executes inside a PostgreSQL transaction using `SELECT ... FOR UPDATE` row locking to prevent race conditions, verifying live status, non-seller identity, integer INR amount, and minimum next bid increment — automatically generating `outbid` notifications.
- **Automated Auction Lifecycle** — Background `syncAuctionStatuses()` loop runs every **15 s** to transition auctions (`upcoming` → `live` → `ended`) and assign winners.
- **Real-Time Socket.IO Server** — Mounted at `/api/socket.io` with auction rooms (`join_auction`, `leave_auction`) and broadcast helpers *(Android currently uses REST polling for reliability)*.
- **Car Moderation & Analytics** — Full CRUD for vehicle submissions, admin approve/reject with reasons, user ban/unban, and dashboard/revenue analytics endpoints.
- **Seeded Demo Catalog** — 10 sample vehicles (`Porsche 911`, `BMW 5 Series`, `Mercedes-Benz E-Class`, `Audi Q7`, `Toyota Camry`, `Honda City`, `Hyundai Creta`, `Mahindra XUV700`, `Tata Nexon EV`, `Volkswagen Tiguan`) with served studio PNGs at `/api/cars/images/*`.

### Web Admin Dashboard (`backend/artifacts/admin-dashboard/`)
- **Operations Console** — React + Vite + Tailwind + shadcn/ui + Recharts SPA covering KPI dashboard, auctions management, car approvals/rejections, user moderation, payments table, and revenue analytics using generated `@workspace/api-client-react` hooks. *(Run locally; not deployed in `render.yaml`.)*

> [!NOTE]
> Online checkout is intentionally a placeholder in v1.0.0 — `POST /api/payments/intent` returns HTTP `501` (`payments_unavailable`). The Android profile screen surfaces this clearly.

---

## Architecture

```mermaid
flowchart TB
    Android["Android App<br/>Kotlin + Jetpack Compose<br/>Retrofit · Kotlinx Serialization · DataStore"]
    Admin["Web Admin Dashboard<br/>React + Vite + Recharts<br/>Generated Orval Hooks"]
    API["Express 5 API Server<br/>JWT · Socket.IO · 15s Status Sync"]
    DB[("PostgreSQL (Neon)<br/>Drizzle ORM · 7 Tables<br/>SELECT FOR UPDATE Bid Locks")]
    Spec["OpenAPI Spec (lib/api-spec)<br/>→ Orval Zod + React Query Codegen"]

    Android -->|"REST Polling (5s / 15s / 30s)<br/>Bearer JWT"| API
    Admin -->|"Admin JWT"| API
    API --> DB
    Spec -.-> API
    Spec -.-> Admin
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Android** | Kotlin 2.2.10, AGP 9.1.1, Gradle 9.3.1, Jetpack Compose (`2024.09.00`), Material 3, Navigation Compose 2.8, Coil 2.7, Retrofit 2.12, `kotlinx-serialization-json`, OkHttp 4.10, DataStore, Coroutines, Robolectric & JUnit |
| **Backend API** | Node.js 22, pnpm 10, Express 5, TypeScript 5.9, Socket.IO 4.8, `bcryptjs`, `jsonwebtoken`, `pino` logging, `esbuild` |
| **Database & ORM** | PostgreSQL (Neon-ready auto-TLS), Drizzle ORM, `drizzle-kit`, `drizzle-zod` (7 tables: `users`, `cars`, `auctions`, `bids`, `watchlist`, `payments`, `notifications`) |
| **API Contract** | OpenAPI 3 (`lib/api-spec`) + Orval codegen (`@workspace/api-zod`, `@workspace/api-client-react`) |
| **Admin Web App** | React, Vite, Tailwind CSS, Radix/shadcn UI, Wouter, TanStack Query, Recharts, Framer Motion |
| **CI/CD & Hosting** | GitHub Actions APK release workflow (`.github/workflows/release-apk.yml`), Render Blueprint (`render.yaml`) |

---

## App Navigation

| Bottom Tab | Screen | Purpose |
| :--- | :--- | :--- |
| **Home** | `HomeScreen` | Live & upcoming auctions, search shortcut, quick refresh |
| **Explore** | `ExploreScreen` | Full catalog browse with `SearchFiltersScreen` |
| **My Bids** | `MyBidsScreen` | Track leading, outbid, won & lost bids |
| **Watchlist** | `WatchlistScreen` | Saved vehicles synced with backend |
| **Profile** | `ProfileScreen` | Account editing, Light/Dark/System theme & logout |

Auth & bidding flows: `Welcome`, `SignIn`, `SignUp`, `AuctionDetails`, `BidConfirmation`, and `SearchFilters`.

---

## API Overview

All routes are mounted under `/api`.

| Group | Endpoints |
| :--- | :--- |
| **Health & Auth** | `GET /healthz` · `POST /auth/{register,login,demo,admin-sign-in}` · `GET /auth/demo-info` |
| **Me** | `GET /me` · `GET/PATCH /users/me` · `GET /bids/my` |
| **Auctions & Bids** | `GET /auctions{,/live,/upcoming,/:id,/:id/bids}` · `POST /auctions/:id/bids` · `POST/PATCH/DELETE /auctions` *(admin)* |
| **Cars** | `GET /cars{,/:id,/my}` · `POST/PATCH/DELETE /cars` · `POST /cars/:id/{approve,reject}` *(admin)* · `GET /cars/images/*` |
| **Engagement** | `GET /watchlist` · `POST/DELETE /watchlist/:auctionId` · `GET /notifications` · `POST /notifications/{read-all,/:id/read}` |
| **Admin & Payments** | `GET /users{,/:id}` · `PATCH /users/:id` · `POST /users/:id/{ban,unban}` · `GET /analytics/{dashboard,auctions,revenue}` · `GET /payments{,/my}` |

---

## Download APK

- **Latest Release:** [`github.com/Amlan0p/Bid-Drive/releases/latest`](https://github.com/Amlan0p/Bid-Drive/releases/latest)
- **Live Backend API:** `https://biddrive-api-6var.onrender.com/api/` (health check: `/api/healthz`)
- **Requirements:** Android 8.0+ (`minSdk 26`, `targetSdk 36`)
- **Demo Account:** Email `demo@biddrive.app` · Password `Demo#Drive2026` (or tap *Demo Login* in the app)

---

## Local Setup

### 1. Backend & Admin Dashboard (pnpm Monorepo)

```bash
git clone https://github.com/Amlan0p/Bid-Drive.git
cd Bid-Drive/backend

cp .env.example .env
npm install -g pnpm@10
pnpm install

set -a; . ./.env; set +a
pnpm --filter @workspace/db push
pnpm --filter @workspace/api-server build
pnpm --filter @workspace/api-server start   # http://localhost:8080/api/healthz
```

Optional commands:
- Seed/reset demo auctions: `pnpm --filter @workspace/api-server seed:demo` or `reset:demo`
- Run admin dashboard locally: `pnpm --filter @workspace/admin-dashboard dev`

| Env Variable | Purpose |
| :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | JWT secret (required ≥ 32 chars in production) |
| `PORT` | Default: `8080` |
| `ENABLE_DEMO` / `SEED_DEMO_DATA` | Control demo login and automatic 10-car catalog seeding |
| `ADMIN_SECRET` | Optional ≥ 16 char secret enabling `/api/auth/admin-sign-in` |

### 2. Android App

1. Copy `android/local.properties.example` → `android/local.properties`.
2. Optionally override `biddrive.apiBaseUrl=http://10.0.2.2:8080/api/` (must end in `/api/`).
3. Open `android/` in **Android Studio** (Java 17, Gradle 9.3.1), sync, and run — or run `./gradlew :app:assembleDebug`.

---

## Project Structure

```text
Bid-Drive/
├── .github/workflows/release-apk.yml   # Builds & publishes debug APK to GitHub Releases
├── render.yaml                         # Render Blueprint deploying backend/
├── android/
│   ├── gradle/libs.versions.toml       # Dependency version catalog
│   └── app/src/main/
│       ├── java/app/biddrive/android/  # Api, Repositories, SessionStore, AppNav, Theme, Screens
│       └── res/                        # Logo, hero photo, Space Grotesk/Geist/JetBrains fonts
└── backend/
    ├── artifacts/
    │   ├── api-server/                 # Express 5 + Socket.IO API, demo seeder, 10 car PNGs
    │   └── admin-dashboard/            # React + Vite + shadcn + Recharts operations console
    └── lib/
        ├── db/                         # Drizzle PostgreSQL schema (7 tables)
        ├── api-spec/                   # OpenAPI spec + Orval config
        ├── api-zod/                    # Generated request/response validators
        └── api-client-react/           # Generated React Query hooks
```

---

## Author

Built by **Amlan Kar** — B.Tech CSE Student, Narula Institute of Technology

[![Portfolio](https://img.shields.io/badge/Portfolio-amlan0p.github.io-6D28D9?style=flat-square&logo=googlechrome&logoColor=white)](https://amlan0p.github.io/Portfolio/)
[![GitHub](https://img.shields.io/badge/GitHub-Amlan0p-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/Amlan0p)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Amlan_Kar-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/amlan-kar-961b7b43b)
[![Email](https://img.shields.io/badge/Email-amlankar00%40gmail.com-EA4335?style=flat-square&logo=gmail&logoColor=white)](mailto:amlankar00@gmail.com)
