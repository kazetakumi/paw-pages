import { redirect, type ServerLoad } from '@sveltejs/kit';
import { asHandler } from '#lib/server/db';

/** Pet chooser for "Log a record" from home. One pet goes straight to its form. */
export const load: ServerLoad = async ({ locals }) => {
  const pets = await asHandler(locals.handler!.claims, (tx) =>
    tx`select id, name from pawpages_pets where archived_at is null order by lower(name), created_at`);
  if (pets.length === 0) redirect(303, '/pets/new');
  if (pets.length === 1) redirect(303, `/pets/${pets[0].id}/log`);
  return { pets: pets.map((p) => ({ id: p.id as string, name: p.name as string })) };
};
