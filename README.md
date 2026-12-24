# Turf Booking: Client

The website of a turf (sports ground) booking platform. Players see which hours
are free, book one and pay online. Turf owners manage their grounds and approve
bookings. An admin manages users, sports and payments.

- **Stack:** Next.js (App Router), React, TypeScript, Tailwind CSS, Zod, GSAP
- **Server repo:** the Express API lives in a separate repository.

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

### Test logins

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
3. **Filters live in the URL**, so a filtered list can be shared and the Back
   button works.
4. **One hook for every form** (`lib/useForm.ts`) with Zod rules
   (`lib/schemas.ts`). The server checks everything again.
5. **Photos are links.** An owner pastes an `https://` link to a photo. Without
   one, the site draws the court of that sport.

## Deploy (Vercel)

Set `API_URL` to the deployed server **before** the first build, because the
forwarding address is fixed when the site is built.
