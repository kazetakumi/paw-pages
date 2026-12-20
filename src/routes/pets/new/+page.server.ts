import { fail, redirect, type Actions } from '@sveltejs/kit';
import { asHandler } from '#lib/server/db';
import { accessToken } from '#lib/server/session';
import { deletePhoto, readPhoto, uploadPhoto } from '#lib/server/photos';

const slugify = (name: string) =>
  name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'pet';
const len = (s: string) => [...s].length;
const suffix = () => Math.random().toString(36).slice(2, 8).padEnd(6, '0');

export const actions: Actions = {
  default: async ({ request, locals, cookies }) => {
    const handler = locals.handler!;
    const f = await request.formData();
    const s = (k: string) => String(f.get(k) ?? '').trim();
    const values = { name: s('name'), species: s('species'), breed: s('breed'), sex: s('sex'), dob: s('dob'), approx: f.get('approx') === 'on' };

    const [{ today }] = await asHandler(handler.claims, (tx) => tx`select current_date::text as today`);

    const errors: Record<string, string> = {};
    if (!values.name) errors.name = 'Enter a name.';
    else if (len(values.name) > 60) errors.name = 'Use 60 characters or fewer.';
    if (!values.species) errors.species = 'Enter a species.';
    else if (len(values.species) > 40) errors.species = 'Use 40 characters or fewer.';
    if (len(values.breed) > 60) errors.breed = 'Use 60 characters or fewer.';
    if (values.sex && values.sex !== 'male' && values.sex !== 'female') errors.sex = 'Choose male, female or leave it empty.';
    if (values.dob) {
      const real = /^\d{4}-\d{2}-\d{2}$/.test(values.dob) && new Date(values.dob + 'T00:00:00Z').toISOString().startsWith(values.dob);
      if (!real) errors.dob = 'Enter a real date.';
      else if (values.dob < '0001-01-01') errors.dob = 'Enter a real date.';
      else if (values.dob > today) errors.dob = 'Date of birth cannot be in the future.';
    } else if (values.approx) errors.dob = 'Enter a date of birth, or clear "approximate".';
    const photo = await readPhoto(f.get('photo'));
    if (photo && 'error' in photo) errors.photo = photo.error;
    if (Object.keys(errors).length) return fail(400, { values, errors });

    const insert = () =>
      asHandler(handler.claims, async (tx) => (await tx`
        insert into pawpages_pets (handler_id, name, species, breed, sex, date_of_birth, dob_is_approx, slug)
        values (${handler.id}, ${values.name}, ${values.species}, ${values.breed || null}, ${values.sex || null},
                ${values.dob || null}, ${values.approx}, ${`${slugify(values.name)}-${suffix()}`})
        returning id`)[0].id as string);
    let id: string;
    try {
      try {
        id = await insert();
      } catch (e) {
        if ((e as { code?: string }).code !== '23505') throw e;
        id = await insert(); // slug collision: retry once with a new suffix
      }
    } catch (e) {
      if ((e as { code?: string }).code === '23514') return fail(400, { values, errors: { dob: 'Date of birth cannot be in the future.' } });
      console.error('add pet failed', e);
      return fail(503, { values, errors: { form: 'The pet could not be saved. Try again.' } });
    }
    if (photo && !('error' in photo)) {
      // The pet is saved already. If the photo fails, send the owner to the photo page to retry.
      const token = accessToken(cookies)!;
      const path = await uploadPhoto(token, id, photo);
      if (path) {
        try {
          await asHandler(handler.claims, (tx) => tx`update pawpages_pets set photo_path = ${path} where id = ${id}`);
        } catch (e) {
          console.error('save photo path failed', e);
          await deletePhoto(token, path);
          redirect(303, `/pets/${id}/photo`);
        }
      } else redirect(303, `/pets/${id}/photo`);
    }
    redirect(303, '/');
  }
};
