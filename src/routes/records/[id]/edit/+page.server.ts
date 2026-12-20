import { error, fail, redirect, type Actions, type ServerLoad } from '@sveltejs/kit';
import { asHandler } from '#lib/server/db';
import { UUID } from '#lib/server/photos';
import { readRecord, suggestionsFor } from '#lib/server/record';

type Rec = { id: string; pet_id: string; kind: string; title: string; given: string; due: string | null; vet: string | null; note: string | null; today: string; pet_name: string };

// Records with a null kind (v1/v2) are read-only, so they are not found here.
const recordOf = async (claims: { sub: string }, id: string) => {
  if (!UUID.test(id)) error(404, 'Record not found');
  const [r] = await asHandler(claims, (tx) => tx`
    select id, pet_id, kind, title, happened_on::text as given, due_on::text as due, vet, note, current_date::text as today,
      (select name from pawpages_pets where id = pet_id) as pet_name
    from pawpages_entries where id = ${id} and kind is not null`);
  if (!r) error(404, 'Record not found');
  return r as unknown as Rec;
};

export const load: ServerLoad = async ({ locals, params }) => {
  const r = await recordOf(locals.handler!.claims, params.id!);
  return { suggestions: await suggestionsFor(locals.handler!.claims), id: r.id, petId: r.pet_id, petName: r.pet_name, values: { kind: r.kind, title: r.title, given: r.given, due: r.due ?? '', vet: r.vet ?? '', note: r.note ?? '' } };
};

export const actions: Actions = {
  save: async ({ request, locals, params }) => {
    const claims = locals.handler!.claims;
    const r = await recordOf(claims, params.id!);
    const { values, errors } = readRecord(await request.formData(), r.today);
    if (Object.keys(errors).length) return fail(400, { values, errors });
    try {
      // a changed or cleared next due date reopens the due; an unchanged one keeps its state
      await asHandler(claims, (tx) => tx`
        update pawpages_entries set kind = ${values.kind}, title = ${values.title}, happened_on = ${values.given},
          due_closed_at = case when ${values.due || null}::date is not distinct from due_on then due_closed_at else null end,
          due_on = ${values.due || null}, vet = ${values.vet || null}, note = ${values.note || null}
        where id = ${r.id}`);
    } catch (e) {
      if ((e as { code?: string }).code === '23514') return fail(400, { values, errors: { given: 'Date given cannot be in the future.' } });
      console.error('edit record failed', e);
      return fail(503, { values, errors: { form: 'The record could not be saved. Try again.' } });
    }
    redirect(303, `/pets/${r.pet_id}`);
  },
  delete: async ({ locals, params }) => {
    const claims = locals.handler!.claims;
    const r = await recordOf(claims, params.id!);
    await asHandler(claims, (tx) => tx`delete from pawpages_entries where id = ${r.id}`);
    redirect(303, `/pets/${r.pet_id}`);
  }
};
