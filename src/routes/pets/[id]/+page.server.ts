import { error, fail, redirect, type Actions, type ServerLoad } from '@sveltejs/kit';
import { asHandler } from '#lib/server/db';
import { reasons } from '#lib/reasons';
import { UUID } from '#lib/server/photos';
import { age } from '#lib/age';
import { dueItems } from '#lib/server/due';


export const load: ServerLoad = async ({ locals, params }) => {
  if (!UUID.test(params.id!)) error(404, 'Pet not found');
  const res = await asHandler(locals.handler!.claims, async (tx) => {
    const [pet] = await tx`
      select id, name, species, breed, sex, photo_path, date_of_birth::text as dob, dob_is_approx,
             archived_at is not null as archived, archived_reason, current_date::text as today
      from pawpages_pets where id = ${params.id!}`;
    if (!pet) return null;
    // dates are read as text so no time zone can shift them
    const entries = await tx`
      select id, kind, title, happened_on::text as given, due_on::text as due, due_closed_at is not null as closed, vet, note
      from pawpages_entries where pet_id = ${pet.id}
      order by happened_on desc, created_at desc`;
    const due = await dueItems(tx, pet.id);
    return { pet, entries, due };
  });
  if (!res) error(404, 'Pet not found');
  const { pet, entries, due } = res;
  const rows = entries.map((e) => ({
    id: e.id as string, kind: e.kind as string | null, title: e.title as string, given: e.given as string,
    due: e.due as string | null, closed: e.closed as boolean, vet: e.vet as string | null, note: e.note as string | null
  }));
  return {
    pet: {
      id: pet.id as string, name: pet.name as string, species: pet.species as string, breed: pet.breed as string | null,
      sex: pet.sex as string | null, dob: pet.dob as string | null, approx: pet.dob_is_approx as boolean,
      photo: pet.photo_path as string | null, archived: pet.archived as boolean, reason: pet.archived_reason as string | null, age: pet.dob ? age(pet.dob, pet.dob_is_approx, pet.today) : null
    },
    due,
    vaccinations: rows.filter((r) => r.kind === 'vaccination'),
    dewormings: rows.filter((r) => r.kind === 'deworming'),
    other: rows.filter((r) => r.kind === null)
  };
};

export const actions: Actions = {
  done: async ({ request, locals, params }) => {
    if (!UUID.test(params.id!)) error(404, 'Pet not found');
    const form = await request.formData();
    const id = String(form.get('id') ?? '');
    if (UUID.test(id)) await asHandler(locals.handler!.claims, (tx) => tx`
      update pawpages_entries set due_closed_at = now()
      where id = ${id} and pet_id = ${params.id!} and due_on is not null and due_closed_at is null
        and exists (select 1 from pawpages_pets p where p.id = pet_id and p.archived_at is null)`);
    redirect(303, form.get('back') === 'home' ? '/' : `/pets/${params.id}`);
  },
  archive: async ({ request, locals, params }) => {
    if (!UUID.test(params.id!)) error(404, 'Pet not found');
    const reason = String((await request.formData()).get('reason') ?? '');
    if (!Object.hasOwn(reasons, reason)) return fail(400, { archiveError: 'Choose a reason.' });
    const rows = await asHandler(locals.handler!.claims, (tx) => tx`
      update pawpages_pets set archived_at = now(), archived_reason = ${reason}
      where id = ${params.id!} and archived_at is null returning id`);
    if (!rows.length) error(404, 'Pet not found');
    redirect(303, '/');
  },
  restore: async ({ locals, params }) => {
    if (!UUID.test(params.id!)) error(404, 'Pet not found');
    const rows = await asHandler(locals.handler!.claims, (tx) => tx`
      update pawpages_pets set archived_at = null, archived_reason = null
      where id = ${params.id!} and archived_at is not null returning id`);
    if (!rows.length) error(404, 'Pet not found');
    redirect(303, `/pets/${params.id}`);
  }
};
