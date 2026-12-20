import { error, type RequestHandler } from '@sveltejs/kit';
import { asHandler } from '#lib/server/db';
import { dueEvent, icalendar } from '#lib/ical';
import { UUID } from '#lib/server/photos';

/** One open due date of the signed-in handler's own unarchived pet, as a one-event calendar file. */
export const GET: RequestHandler = async ({ params, locals }) => {
  if (!locals.handler || !UUID.test(params.id!)) error(404);
  const [r] = await asHandler(locals.handler.claims, (tx) => tx`
    select d.entry_id, d.pet_name, d.title, d.due_on::text as due_on, e.kind
    from pawpages_due_items d join pawpages_entries e on e.id = d.entry_id
    where d.entry_id = ${params.id!} and d.handler_id = ${locals.handler!.claims.sub}`);
  if (!r) error(404);
  const name = `${r.pet_name}-${r.title}`.normalize('NFKD').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'event';
  return new Response(icalendar([dueEvent(r)]), {
    headers: { 'content-type': 'text/calendar; charset=utf-8', 'content-disposition': `attachment; filename="${name}.ics"`, 'cache-control': 'private, no-store' }
  });
};
