import { len, realDate } from '#lib/date';
import { asHandler } from '#lib/server/db';


// Reads and validates the record form fields. Shared by logging and editing.
export function readRecord(f: FormData, today: string) {
  const s = (k: string) => String(f.get(k) ?? '').trim();
  const values = { kind: s('kind'), title: s('title'), given: s('given'), due: s('due'), vet: s('vet'), note: s('note') };
  const errors: Record<string, string> = {};
  if (values.kind !== 'vaccination' && values.kind !== 'deworming') errors.kind = 'Choose vaccination or deworming.';
  if (!values.title) errors.title = 'Enter a name.';
  else if (len(values.title) > 120) errors.title = 'Use 120 characters or fewer.';
  if (!values.given) errors.given = 'Enter the date given.';
  else if (!realDate(values.given)) errors.given = 'Enter a real date.';
  else if (values.given > today) errors.given = 'Date given cannot be in the future.';
  if (values.due) {
    if (!realDate(values.due)) errors.due = 'Enter a real date.';
    else if (!errors.given && values.due < values.given) errors.due = 'Next due cannot be before the date given.';
  }
  if (len(values.vet) > 120) errors.vet = 'Use 120 characters or fewer.';
  if (len(values.note) > 2000) errors.note = 'Use 2000 characters or fewer.';
  return { values, errors };
}

export type Suggestions = Record<'vaccination' | 'deworming', string[]>;

/** The handler's own distinct titles per kind (all pets), most used first, up to 20 each. */
export async function suggestionsFor(claims: { sub: string }): Promise<Suggestions> {
  const rows = await asHandler(claims, (tx) => tx`
    select kind, title from (
      select kind, mode() within group (order by btrim(title)) as title,
        row_number() over (partition by kind order by count(*) desc, max(happened_on) desc, mode() within group (order by btrim(title))) as n
      from pawpages_entries where kind is not null
      group by kind, lower(btrim(title))
    ) t where n <= 20 order by kind, n`);
  const out: Suggestions = { vaccination: [], deworming: [] };
  for (const r of rows) out[r.kind as keyof Suggestions].push(r.title as string);
  return out;
}
