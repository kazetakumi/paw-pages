import { error, fail, redirect, type Actions, type ServerLoad } from '@sveltejs/kit';
import { asHandler } from '#lib/server/db';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const len = (s: string) => [...s].length;
const realDate = (d: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(d) && d >= '0001-01-01' && new Date(d + 'T00:00:00Z').toISOString().startsWith(d);

const petOf = (claims: { sub: string }, id: string) =>
  asHandler(claims, async (tx) => {
    const [pet] = await tx`select id, name, current_date::text as today from pawpages_pets where id = ${id}`;
    return pet as { id: string; name: string; today: string } | undefined;
  });

export const load: ServerLoad = async ({ locals, params }) => {
  if (!UUID.test(params.id!)) error(404, 'Pet not found');
  const pet = await petOf(locals.handler!.claims, params.id!);
  if (!pet) error(404, 'Pet not found');
  return { pet: { id: pet.id, name: pet.name }, today: pet.today };
};

export const actions: Actions = {
  default: async ({ request, locals, params }) => {
    if (!UUID.test(params.id!)) error(404, 'Pet not found');
    const claims = locals.handler!.claims;
    const pet = await petOf(claims, params.id!);
    if (!pet) error(404, 'Pet not found');
    const f = await request.formData();
    const s = (k: string) => String(f.get(k) ?? '').trim();
    const values = { kind: s('kind'), title: s('title'), given: s('given'), due: s('due'), vet: s('vet'), note: s('note') };

    const errors: Record<string, string> = {};
    if (values.kind !== 'vaccination' && values.kind !== 'deworming') errors.kind = 'Choose vaccination or deworming.';
    if (!values.title) errors.title = 'Enter a name.';
    else if (len(values.title) > 120) errors.title = 'Use 120 characters or fewer.';
    if (!values.given) errors.given = 'Enter the date given.';
    else if (!realDate(values.given)) errors.given = 'Enter a real date.';
    else if (values.given > pet.today) errors.given = 'Date given cannot be in the future.';
    if (values.due) {
      if (!realDate(values.due)) errors.due = 'Enter a real date.';
      else if (!errors.given && values.due < values.given) errors.due = 'Next due cannot be before the date given.';
    }
    if (len(values.vet) > 120) errors.vet = 'Use 120 characters or fewer.';
    if (len(values.note) > 2000) errors.note = 'Use 2000 characters or fewer.';
    if (Object.keys(errors).length) return fail(400, { values, errors });

    try {
      await asHandler(claims, (tx) => tx`
        insert into pawpages_entries (pet_id, kind, title, happened_on, due_on, vet, note)
        values (${pet.id}, ${values.kind}, ${values.title}, ${values.given}, ${values.due || null}, ${values.vet || null}, ${values.note || null})`);
    } catch (e) {
      console.error('log record failed', e);
      return fail(503, { values, errors: { form: 'The record could not be saved. Try again.' } });
    }
    redirect(303, `/pets/${pet.id}`);
  }
};
