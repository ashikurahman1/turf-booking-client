# Turf Booking: Client

The website of a turf (sports ground) booking platform. Players see which hours
are free, book one and pay online. Turf owners manage their grounds and approve
bookings. An admin manages users, sports and payments.

| | |
|---|---|
| Live site | https://turfbooking-sage.vercel.app |
| Live API | https://turf-booking-server-1ine.onrender.com |
| Client code | https://github.com/ashikurahman1/turf-booking-client |
| Server code | https://github.com/ashikurahman1/turf-booking-server |

## The problem

Most turfs take bookings by phone. A player cannot see which hours are free, and
two teams can be promised the same hour. Here the free hours are on the site, an
hour is paid online, and the database refuses to sell it twice.

## Roles and features

| Role | Can do |
|---|---|
| Player | Search, filter and sort turfs, see free hours, book, pay with Stripe, cancel and get a refund, review a turf after playing |
| Owner | Add, edit, hide and delete own turfs, approve, complete or cancel bookings on them |
| Admin | Change roles, block users, manage sports, see every payment |

Also: email and Google login, a timer on unpaid bookings, and loading, empty and
error states on phone, tablet and desktop.

**Stack:** Next.js (App Router), React, TypeScript, Tailwind CSS, Zod, GSAP

## Run locally

Start the server first (see its README), then:

```bash
npm install
cp .env.example .env.local
npm run dev              # http://localhost:3000
```

| Name | Purpose |
|---|---|
| `API_URL` | Address of the API server, without `/api` at the end |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth client id; empty hides the Google button |

### Test logins (live site too)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@turf.test` | `Admin1234` |
| Owner | `owner@turf.test` | `Owner1234` |
| User | `user@turf.test` | `User1234` |

## Design decisions

1. **Data is loaded in the browser (CSR).** Free hours change all the time and
   each dashboard is different for each person, so the pages ask the API when
   they open.
2. **The browser never talks to the API server directly.** It calls `/api/*` on
   this site and Next.js forwards it (`next.config.mjs`). The login cookie then
   belongs to one site, and no code here can read it.
3. **Google login opens in the same tab, not in a popup.** Browsers and ad
   blockers often stop popups. Google sends the result to the server, which sets
   the login cookie and opens the next page.
4. **Filters live in the URL**, so a filtered list can be shared and the Back
   button works.
5. **One hook for every form** (`lib/useForm.ts`) with Zod rules
   (`lib/schemas.ts`). The server checks everything again.
6. **Photos are links.** An owner pastes an `https://` link to a photo. Without
   one, the site draws the court of that sport.

## Deploy (Vercel)

Set `API_URL` to the deployed server **before** the first build, because the
forwarding address is fixed when the site is built.

For Google login, add these to the OAuth client in the Google Cloud console:

- **Authorized JavaScript origins:** the site address
- **Authorized redirect URIs:** the site address + `/api/auth/google/return`

For local work, add the same two with `http://localhost:3000`.
