import type postgres from 'postgres';

/** Open due items from pawpages_due_items (joined to the entry for kind), oldest first, then pet name. One pet if given. */
export const dueItems = async (tx: postgres.TransactionSql, petId?: string) =>
  (await tx`
    select d.entry_id, d.pet_id, d.pet_name, d.title, d.due_on::text as due_on, d.days_until, d.is_overdue, e.kind
    from pawpages_due_items d join pawpages_entries e on e.id = d.entry_id
    where ${petId ? tx`d.pet_id = ${petId}` : tx`true`}
    order by d.due_on, lower(d.pet_name), d.entry_id`).map(dueRow);

/** One row of pawpages_due_items (joined to its entry for kind), shaped for the pages. */
export const dueRow = (d: Record<string, unknown>) => ({
  id: d.entry_id as string,
  petId: d.pet_id as string,
  petName: d.pet_name as string,
  title: d.title as string,
  kind: d.kind as 'vaccination' | 'deworming' | null,
  due: d.due_on as string,
  days: Number(d.days_until),
  overdue: d.is_overdue as boolean
});
export type DueRow = ReturnType<typeof dueRow>;
