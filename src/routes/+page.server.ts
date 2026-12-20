import { redirect, type Actions, type ServerLoad } from '@sveltejs/kit';
import { asHandler } from '#lib/server/db';
import { signOut } from '#lib/server/session';
import { age } from '#lib/age';
import { dueRow } from '#lib/server/due';

export const load: ServerLoad = async ({ locals }) => {
  const handler = locals.handler!;
  const { name, today, pets, due } = await asHandler(handler.claims, async (tx) => {
    const [row] = await tx`select name, current_date::text as today from pawpages_handlers where id = ${handler.id}`;
    // date_of_birth is read as text so no time zone can shift it
    const pets = await tx`
      select id, name, date_of_birth::text as dob, dob_is_approx, photo_path
      from pawpages_pets where archived_at is null order by lower(name), created_at`;
    // the view lists open items of active pets; oldest first, then pet name
    const due = await tx`
      select d.entry_id, d.pet_id, d.pet_name, d.title, d.due_on::text as due_on, d.days_until, d.is_overdue, e.kind
      from pawpages_due_items d join pawpages_entries e on e.id = d.entry_id
      order by d.due_on, lower(d.pet_name), d.entry_id`;
    return { name: row?.name as string | undefined, today: row?.today as string, pets, due };
  });
  const items = due.map(dueRow);
  const next = new Map<string, (typeof items)[number]>();
  for (const i of items) if (!next.has(i.petId)) next.set(i.petId, i);
  const list = pets.map((p) => ({ id: p.id as string, name: p.name as string, photo: (p.photo_path as string | null), age: p.dob ? age(p.dob, p.dob_is_approx, today) : null, next: next.get(p.id as string) ?? null }));
  // next due date, then name; pets with nothing open last by name (items are already in that order)
  const rank = (p: (typeof list)[number]) => (p.next ? items.indexOf(p.next) : items.length);
  list.sort((a, b) => rank(a) - rank(b) || a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
  return { name, pets: list, due: items };
};

export const actions: Actions = {
  signOut: async ({ cookies }) => {
    await signOut(cookies);
    redirect(303, '/sign-in');
  }
};
