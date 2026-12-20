import { error, type ServerLoad } from '@sveltejs/kit';
import { asHandler } from '#lib/server/db';
import { UUID } from '#lib/server/photos';
import { age } from '#lib/age';
import { dueRow } from '#lib/server/due';


export const load: ServerLoad = async ({ locals, params }) => {
  if (!UUID.test(params.id!)) error(404, 'Pet not found');
  const res = await asHandler(locals.handler!.claims, async (tx) => {
    const [pet] = await tx`
      select id, name, species, breed, sex, photo_path, date_of_birth::text as dob, dob_is_approx,
             archived_at is not null as archived, current_date::text as today
      from pawpages_pets where id = ${params.id!}`;
    if (!pet) return null;
    // dates are read as text so no time zone can shift them
    const entries = await tx`
      select id, kind, title, happened_on::text as given, due_on::text as due, vet, note
      from pawpages_entries where pet_id = ${pet.id}
      order by happened_on desc, created_at desc`;
    const due = await tx`
      select d.entry_id, d.pet_id, d.pet_name, d.title, d.due_on::text as due_on, d.days_until, d.is_overdue, e.kind
      from pawpages_due_items d join pawpages_entries e on e.id = d.entry_id
      where d.pet_id = ${pet.id} order by d.due_on, d.entry_id`;
    return { pet, entries, due };
  });
  if (!res) error(404, 'Pet not found');
  const { pet, entries, due } = res;
  const rows = entries.map((e) => ({
    id: e.id as string, kind: e.kind as string | null, title: e.title as string, given: e.given as string,
    due: e.due as string | null, vet: e.vet as string | null, note: e.note as string | null
  }));
  return {
    pet: {
      id: pet.id as string, name: pet.name as string, species: pet.species as string, breed: pet.breed as string | null,
      sex: pet.sex as string | null, dob: pet.dob as string | null, approx: pet.dob_is_approx as boolean,
      photo: pet.photo_path as string | null, archived: pet.archived as boolean, age: pet.dob ? age(pet.dob, pet.dob_is_approx, pet.today) : null
    },
    due: due.map(dueRow),
    vaccinations: rows.filter((r) => r.kind === 'vaccination'),
    dewormings: rows.filter((r) => r.kind === 'deworming'),
    other: rows.filter((r) => r.kind === null)
  };
};
