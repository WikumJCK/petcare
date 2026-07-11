# Home4Paws 🐾

A community rescue network that connects stray animals with people who can rescue, foster, adopt, or provide temporary care. Report strays with photos and location, browse animals needing help on a live map, and track rescues in real time.

## Features

- **Report a stray** — animal type, condition flags (injured, sick, pregnant, urgent, …), photos, and a map location picker
- **Browse & filter animals** — by type, status, urgency, and verification
- **Live map** — Leaflet map of all reported animals with status markers
- **Rescue lifecycle** — status flow from `reported` → `volunteer_enroute` → `rescued` → `fostered` → `available_adoption` → `adopted` (plus `lost` / `found`)
- **Nearby notifications** — users within their configured radius are notified of new reports, respecting per-user preferences (dogs / cats / emergencies)
- **Accounts & roles** — JWT cookie auth with `user`, `ngo`, and `admin` roles, plus reputation scores for reporters
- **Dashboard & stats** — community totals, recent animals, and top rescuers

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) + React 19 |
| Styling | Tailwind CSS 4, Framer Motion, Lucide icons |
| Database | SQLite via `better-sqlite3` (file at `data/home4paws.db`) |
| Auth | JWT (`jsonwebtoken`) stored in an HTTP-only cookie, `bcryptjs` password hashing |
| Maps | Leaflet + React Leaflet |

No external services are required — the database is a local file that is created and seeded automatically on first run.

## Getting Started

### Prerequisites

- Node.js 20+ (required by Next.js 16)
- npm

### Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (if 3000 is busy, Next.js picks the next free port and prints it).

On first run the app creates `data/home4paws.db`, applies the schema, and seeds demo users and animals.

### Demo accounts

All demo accounts use the password `demo123`:

| Email | Role |
|---|---|
| `priya@demo.com` | user |
| `rahul@demo.com` | user |
| `ngo@demo.com` | ngo |
| `admin@demo.com` | admin |

### Environment variables

| Variable | Default | Notes |
|---|---|---|
| `JWT_SECRET` | dev fallback built in | Set a strong secret in production |

### Other scripts

```bash
npm run build   # production build
npm run start   # serve the production build
npm run lint    # eslint
```

To reset the database, stop the server and delete the `data/` directory — it is recreated and reseeded on the next start.

## Project Structure

```
app/
  page.js               # Landing page with hero, stats, recent animals
  animals/              # Browse list + animal detail ([id])
  map/                  # Full-screen Leaflet map of reports
  report/               # Report-a-stray form with location picker
  dashboard/            # User dashboard
  notifications/        # Nearby-report notifications
  login/ register/      # Auth pages
  api/
    animals/            # GET list w/ filters, POST report, [id] detail/update
    auth/               # login, logout, register, me
    notifications/      # user notifications
    stats/              # community stats
components/             # AnimalCard, MapView, LocationPicker, Navbar
contexts/AuthContext.js # Client-side auth state
lib/
  db.js                 # SQLite connection, schema, demo seed
  auth.js               # JWT sign/verify, current-user helper
data/                   # SQLite database (gitignored, auto-created)
```

## Database

The schema (see [lib/db.js](lib/db.js)) covers `users`, `animals`, `animal_images`, `animal_updates`, `adoptions`, `notifications`, and `favorites`, with indexes on location, status, and type. WAL journaling and foreign keys are enabled.
