# Athena web (packages/web)

## Intent
A web client with the mobile app's features, for desktop and phone browsers. Vietnamese only.
Stack: Next.js (App Router), shadcn/ui, Tailwind, react-hook-form + zod.

## Approaches to the session
- **A:** tokens in `localStorage`, as the Expo web build does. Little code; XSS can steal them.
- **B (chosen):** httpOnly cookies; the Next server proxies `/api/*` to the API and refreshes there.
  More code; tokens never reach page scripts, and the API needs no CORS or other change.

## Consequences of B
- Refresh tokens are single use, so concurrent refreshes are shared in process memory. More than one web
  instance needs a shared store.
- Job status is polled; the socket would require the access token in the browser.
- Avatars go through `/api/avatar`, so the S3 bucket needs no CORS rule.

## Not included
Daily study reminders.

## Deployment
CI builds `packages/web/Dockerfile` beside the API image; a push to `main` runs both from
`packages/api/docker-compose.prod.yml`. Web and API share `athena.seanstudio.site`; the nginx vhost and certificate renewal live only on the
VPS (`/opt/nginx/conf.d/athena.conf`, whose header explains the routing).

## Tasks
Scaffold and theme · session proxy · auth · home, courses, path · community · create path by chat ·
lesson, quiz, tutor · profile.

## Run
`pnpm dev:web` (port 3100). `API_URL` (see `packages/web/.env.example`) points at the API.
In production set `API_URL` and serve over HTTPS: the cookies are `Secure`.
