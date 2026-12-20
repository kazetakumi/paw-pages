import { redirect, type Actions, type ServerLoad } from '@sveltejs/kit';
import { asHandler } from '#lib/server/db';
import { signOut } from '#lib/server/session';
import { age } from '#lib/age';

export const load: ServerLoad = async ({ locals }) => {
  const handler = locals.handler!;
  const { name, today, pets } = await asHandler(handler.claims, async (tx) => {
    const [row] = await tx`select name, current_date::text as today from pawpages_handlers where id = ${handler.id}`;
    // date_of_birth is read as text so no time zone can shift it
    const pets = await tx`
      select id, name, date_of_birth::text as dob, dob_is_approx, photo_path
      from pawpages_pets where archived_at is null order by lower(name), created_at`;
    return { name: row?.name as string | undefined, today: row?.today as string, pets };
  });
  return {
    name,
    pets: pets.map((p) => ({ id: p.id as string, name: p.name as string, photo: (p.photo_path as string | null), age: p.dob ? age(p.dob, p.dob_is_approx, today) : null }))
  };
};

export const actions: Actions = {
  signOut: async ({ cookies }) => {
    await signOut(cookies);
    redirect(303, '/sign-in');
  }
};
