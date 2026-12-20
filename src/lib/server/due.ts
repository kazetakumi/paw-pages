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
