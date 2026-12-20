# Paw Pages v3 — context

Read this before you write code. The full spec is `docs/spec.html`.

## Stack

- One SvelteKit app in TypeScript, `adapter-node`. Root `package.json`.
- Postgres through `postgres` (postgres.js). No ORM. No migration tool.
- Supabase Auth and Storage over REST with `fetch`, from the server only.
- Config from the root `.env` (gitignored). `.env.example` lists the keys.

## Hard rules

1. The browser talks only to the SvelteKit server. No Supabase key, client or domain reaches the browser.
2. RLS is the security boundary. A signed-in request runs in a transaction with `set local role authenticated` and `request.jwt.claims`. Never use `service_role` for application data.
3. The session is an httpOnly cookie (`httpOnly; Secure; SameSite=Lax`). The server refreshes it. The browser holds no token.
4. Photos are proxied from the private `pet-photos` bucket. Path: `{pet_id}/{filename}`.
5. Dates are calendar dates. Format the date you receive. Never shift it.
6. Due and overdue come from the `pawpages_due_items` view. Do not recompute them.
7. Migrations 0001–0013 are frozen. New ones start at 0014 and are additive only.
8. Every new database object has the `pawpages_` prefix.
9. Only `src/lib/server/db.ts` opens a connection. It has two helpers: `asHandler` (RLS) and `asAnon`.

## Domain words

Code says `handler`. The UI says "you" or "owner". Other words: pet, entry, due item, ledger, archive, restore.

## Testing

No test code. Run the app, then check each acceptance criterion by hand in Chrome (profile `akhiljp.subscriptions`), on a phone-size and a desktop-size window.

## Layout

```
src/lib/server/   server-only modules (db.ts)
src/routes/       pages and endpoints
supabase/migrations/   SQL migrations
dbschema/         schema reference
docs/             spec, tickets, memo
```
