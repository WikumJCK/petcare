# Home4Paws — Feature Roadmap

Ideas for extending the app, grouped by theme and ordered roughly by value-for-effort.
Effort: **S** = a few hours, **M** = a day or two, **L** = multi-day.

## 1. Quick wins (the database schema already supports these)

| Feature | Effort | Notes |
|---|---|---|
| **Favorites / watchlist** | S | `favorites` table already exists in `lib/db.js` but has no API or UI. Add a heart button to `AnimalCard`, a `/api/favorites` route, and a "Saved" tab on the dashboard. |
| **User profile & settings page** | M | `users` already has `phone`, `avatar`, `location_lat/lng`, `notification_radius`, `notify_dogs/cats/emergency`, and foster fields — none editable anywhere. Add `/profile` + `PATCH /api/auth/me`. |
| **Adoption request & verification flow** | M | `adoptions` table (`pending/verified/rejected`) is only read in `app/api/animals/[id]/route.js`. Add "Request to adopt" on `available_adoption` animals and an NGO/admin review queue with the verification photo. |
| **Admin verification of reports** | S | `animals.is_verified` + `verification_notes` exist with no admin UI. Add a verify action for `admin`/`ngo` roles; show a verified badge. |
| **Volunteer "I'm on my way"** | S | One-click status change to `volunteer_enroute` that writes an `animal_updates` row — both the status and update type already exist. |

## 2. Core experience

| Feature | Effort | Notes |
|---|---|---|
| **Real image upload** | M | Currently image URLs are stored as text. Accept file uploads (local `public/uploads` for dev, S3/Cloudinary for prod) in the report form. |
| **Comments on animal pages** | S | Reuse `animal_updates` with `update_type='comment'`; the timeline UI already renders updates. |
| **Search & richer filters** | M | Free-text search over breed/color/description; "within X km of me" filter using the existing `idx_animals_location` index. |
| **Lost & Found matching** | M | Suggest matches between `lost` reports and `found`/`reported` animals by type, color, size, and proximity. |
| **Notification read state & badge** | S | `notifications.is_read` exists; add mark-as-read and an unread count badge in the navbar. |

## 3. Community & gamification

| Feature | Effort | Notes |
|---|---|---|
| **Reputation levels & badges** | S | `reputation_score` already increments on report; define levels (Helper → Rescuer → Guardian) and award for rescues/adoptions too. |
| **Public leaderboard page** | S | Expand the top-rescuers stat from `/api/stats` into a full page. |
| **NGO profile pages** | M | Public page per `ngo` user: animals under their care, contact info, donation link. |
| **Success stories feed** | M | Before/after photos for `adopted` animals; strong social/marketing surface. |

## 4. Rescue coordination

| Feature | Effort | Notes |
|---|---|---|
| **Foster matching** | M | When an animal needs fostering, notify users whose `can_foster_cats/dogs` + `foster_capacity` match. |
| **Rescue task assignment** | M | Let a volunteer claim a report, show who is handling it, support hand-off; builds on `animal_updates`. |
| **Duplicate report detection** | S | On submit, warn if an active report of the same type exists within ~200 m. |
| **Vet directory** | L | New `vets` table + map layer of nearby clinics; link from urgent reports. |

## 5. Platform & infrastructure

| Feature | Effort | Notes |
|---|---|---|
| **Real-time map updates** | M | SSE or lightweight polling so new nearby reports appear without refresh. |
| **Web push notifications** | L | Service worker + Push API so alerts arrive outside the app. |
| **PWA support** | M | Installable app, offline shell, camera capture in the report form — big win for on-the-street reporting. |
| **Email notifications** | M | Resend/Nodemailer for urgent nearby reports and adoption status changes. |
| **Input validation & rate limiting** | M | Add `zod` validation on API routes; require `JWT_SECRET` from env in production (remove the hardcoded fallback in `lib/auth.js`). |
| **Tests** | M | Vitest for API routes; a few Playwright smoke flows (report → rescue → adopt). |
| **i18n** | L | English + local language toggle for wider community reach. |

## Suggested order

1. Start with **section 1** — the schema is done, so these are mostly UI + thin API routes and deliver visible product value fast.
2. Then **notification read state**, **comments**, and **real image upload** — they round out the core loop.
3. **Validation/JWT hardening** before any public deployment.
4. Pick from sections 3–5 based on whether the goal is community growth (3), rescue operations (4), or production readiness (5).
