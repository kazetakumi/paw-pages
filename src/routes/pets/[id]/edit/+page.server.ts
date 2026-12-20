import { error, fail, redirect, type Actions, type ServerLoad } from '@sveltejs/kit';
import { asHandler } from '#lib/server/db';
import { UUID } from '#lib/server/photos';
import { readPet } from '#lib/server/pet';

const find = (claims: { sub: string }, id: string) =>
  UUID.test(id)
    ? asHandler(claims, (tx) => tx`
        select id, name, species, breed, sex, date_of_birth::text as dob, dob_is_approx, archived_at is not null as archived,
               current_date::text as today
        from pawpages_pets where id = ${id}`).then(([p]) => p)
    : undefined;

export const load: ServerLoad = async ({ locals, params }) => {
  const p = await find(locals.handler!.claims, params.id!);
  if (!p) error(404, 'Pet not found');
  return {
    id: p.id as string,
    archived: p.archived as boolean,
    values: { name: p.name as string, species: p.species as string, breed: (p.breed as string | null) ?? '', sex: (p.sex as string | null) ?? '', dob: (p.dob as string | null) ?? '', approx: p.dob_is_approx as boolean }
  };
};

export const actions: Actions = {
  default: async ({ request, locals, params }) => {
    const claims = locals.handler!.claims;
    const p = await find(claims, params.id!);
    if (!p) error(404, 'Pet not found');
    const { values, errors } = readPet(await request.formData(), p.today);
    if (Object.keys(errors).length) return fail(400, { values, errors });
    try {
      await asHandler(claims, (tx) => tx`
        update pawpages_pets set name = ${values.name}, species = ${values.species}, breed = ${values.breed || null},
          sex = ${values.sex || null}, date_of_birth = ${values.dob || null}, dob_is_approx = ${values.approx}
        where id = ${p.id}`);
    } catch (e) {
      if ((e as { code?: string }).code === '23514') return fail(400, { values, errors: { dob: 'Date of birth cannot be in the future.' } });
      console.error('edit pet failed', e);
      return fail(503, { values, errors: { form: 'The pet could not be saved. Try again.' } });
    }
    redirect(303, `/pets/${p.id}`);
  }
};
