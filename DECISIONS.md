# Rendering decisions

Muhammad Rayyan Taimoor Khan, FA23-BCS-072. Variant 2 (72 → last digit 2 → 2 mod 4 = 2): study rooms and bookings, 409 when a time slot overlaps.

| Page | Strategy | Reason |
| --- | --- | --- |
| `/` | SSG (`force-static`) | The text is the same for every visitor and only changes when the code changes, so it is built once and served as a file. |
| `/resources` | SSR (`force-dynamic`, API called with `no-store`) | The result depends on `q` and `page` in the URL, which cannot all be built in advance. Rendering per request also shows the current availability, and the search works without client JavaScript. |
| `/resources/[id]` | ISR (`revalidate = 60`, `generateStaticParams`) | Room facts are the same for everyone and change rarely. Visitors get a cached page, and an edit in the API appears within about a minute without a new deployment. The page prints when it was last refreshed. |
| `/dashboard` | Client Component (`BookingsPanel`) inside a static shell | The list is private and interactive: it needs loading and error states, a form, and an optimistic update with rollback. TanStack Query manages that in the browser. No user data is in the prerendered HTML. |
| `/staff` | SSR (`force-dynamic`) | The data is private to staff and must be current. The role is checked on the server before any booking is fetched, so nothing is sent to other users. |
| `/login` | SSG page with a Client Component form | The page is the same for everyone. Only the form needs state for errors and the busy button. |
| `/forbidden` and 404 pages | SSG (an unknown room id is cached through ISR) | Fixed messages. Unknown room ids return status 404. |

## Related choices

- **Server Components by default.** Only these files use `'use client'`: the providers, session links, login form, bookings panel, booking form, bookings hooks, staff status button, and the error page, which Next.js requires to be a Client Component.
- **The navigation bar reads the session in the browser.** Calling `auth()` in the root layout would read cookies on every request and turn the SSG and ISR pages into SSR.
- **The browser never receives the API token.** It stays in the encrypted, httpOnly session cookie. Browser code calls this app's Route Handlers, which add the token on the server.
- **The staff role is checked three times.** Once in the middleware, again in the `/staff` page and the `PATCH` Route Handler, and finally in the API.
- **The middleware uses the Node.js runtime** because pino needs Node.js APIs.
