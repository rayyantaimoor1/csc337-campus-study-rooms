# Campus Study Rooms

CSC337 Advanced Web Technologies, Lab Final. Muhammad Rayyan Taimoor Khan, FA23-BCS-072.

A Next.js frontend for the Campus Resource Booking Service, **variant 2**: students book study rooms, and an overlapping time slot returns 409.

| | |
| --- | --- |
| Live site | https://csc337-campus-study-rooms.vercel.app |
| Health check | https://csc337-campus-study-rooms.vercel.app/api/health |
| Booking API | https://csc337-booking-api.vercel.app/api/v1/resources |

- Repository root: the Next.js 15 app (TypeScript, Tailwind CSS 4, TanStack Query 5, Auth.js 5, pino)
- [`backend/`](backend): the Express 5 API it talks to
- [`DECISIONS.md`](DECISIONS.md): the rendering strategy of each page
- [`evidence/`](evidence): test output, logs, and screenshots of the local and live site

## Run it

Needs Node.js 20 or later.

```bash
npm install
npm install --prefix backend
cp .env.example .env.local     # then fill in AUTH_SECRET (npx auth secret)

npm run dev:api                # API on http://localhost:4000
npm run dev                    # app on http://localhost:3000, in a second terminal
```

Test users: `student1` / `pass1234` and `staff1` / `pass1234`.

## Test it

```bash
npm test                       # Jest and React Testing Library
npm run test:api               # API rules: overlap, validation, roles
npm run test:e2e               # builds, then runs Playwright in Google Chrome
```

## Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `API_BASE_URL` | app | Address of the booking API, without `/api/v1` |
| `AUTH_SECRET` | app | Encrypts the session cookie |
| `JWT_SECRET` | API | Signs access tokens. Required in production |
| `LOG_LEVEL` | both | Optional, default `info` |

None of them has the `NEXT_PUBLIC_` prefix, so none reaches the browser.

## Deploy to Vercel

Create two Vercel projects from this repository:

1. **API**: root directory `backend`, with `JWT_SECRET` set.
2. **App**: root directory `.`, with `API_BASE_URL` (the address of project 1) and `AUTH_SECRET` set.

## Known limits

- The API keeps bookings in memory. They reset when it restarts, and on Vercel also when an idle instance is recycled.
- `GET /api/v1/bookings` (staff only) is an addition to the endpoint table in the exam. The staff page needs a list to act on.
