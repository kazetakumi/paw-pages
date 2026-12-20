# Paw Pages

Pet owners keep each pet's profile and its vaccination and deworming records. Paw Pages sends no notifications. A private calendar link does the reminding.

Read `CONTEXT.md` first. `docs/spec.html` is the v3 spec. `docs/tickets/` is the board. `dbschema/` explains the schema.

## Stack

One SvelteKit app in TypeScript with `adapter-node`. Postgres access uses `postgres` (postgres.js). No ORM. No migration tool. Migrations are hand-written SQL in `supabase/migrations/`.

## Run

```
npm install
cp .env.example .env     # then fill in the values
npm run dev -- --port 5181
```

Build and run: `npm run build`, then `PORT=5181 npm start`. `npm start` reads `.env`. Set `ORIGIN=https://<prod host>` in production behind the tunnel (adapter-node needs it). Without it, form POSTs get 403 under `npm start` over http. Set `BODY_SIZE_LIMIT=6M` in production; the default of 512K blocks photo uploads over that size.

`DATABASE_URL` must be an IPv4-reachable Postgres URL on port 5432. The Supabase direct host is IPv6 only. On a network without IPv6, use the session pooler URL (`postgres.<ref>` user, port 5432).

## Test

There is no test code. Check each ticket by hand in Chrome against its acceptance criteria.
