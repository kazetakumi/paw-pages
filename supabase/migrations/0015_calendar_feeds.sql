-- Private calendar feed. v3.
--
-- One secret token per handler. The owner puts a link containing the token
-- into a phone calendar, and the calendar app fetches it with no sign-in.
-- Replacing the token kills the old link.
--
-- The feed endpoint runs as anon. Anon has no policy on any table, so the only
-- way in is pawpages_calendar_feed(token): it returns five fields of the open,
-- unarchived due items of the one handler who owns the token, and nothing for
-- an unknown token.
--
-- Additive: one new table and one new function.

create table pawpages_calendar_feeds (
  handler_id uuid primary key references pawpages_handlers (id) on delete cascade,
  token      text not null unique,
  created_at timestamptz not null default now()
);

alter table pawpages_calendar_feeds enable row level security;

-- A handler reads, creates and replaces only their own row. No delete policy.
create policy pawpages_handler_reads_feed on pawpages_calendar_feeds
  for select to authenticated using (handler_id = (select auth.uid()));

create policy pawpages_handler_creates_feed on pawpages_calendar_feeds
  for insert to authenticated with check (handler_id = (select auth.uid()));

create policy pawpages_handler_replaces_feed on pawpages_calendar_feeds
  for update to authenticated
  using (handler_id = (select auth.uid()))
  with check (handler_id = (select auth.uid()));

revoke all on pawpages_calendar_feeds from anon;

-- Open condition is the same as pawpages_due_items: due date set, not closed,
-- pet not archived. The view is security_invoker and anon has no policies, so
-- the function reads the tables directly and filters by the token's handler.
create function pawpages_calendar_feed(feed_token text)
returns table (entry_id uuid, pet_name text, kind text, title text, due_on date)
language sql
stable
security definer
set search_path = ''
as $$
  select e.id, p.name, e.kind, e.title, e.due_on
  from public.pawpages_calendar_feeds f
  join public.pawpages_pets p on p.handler_id = f.handler_id
  join public.pawpages_entries e on e.pet_id = p.id
  where f.token = feed_token
    and e.due_on is not null
    and e.due_closed_at is null
    and p.archived_at is null
  order by e.due_on, e.id;
$$;

revoke all on function pawpages_calendar_feed(text) from public;
grant execute on function pawpages_calendar_feed(text) to anon, authenticated;
