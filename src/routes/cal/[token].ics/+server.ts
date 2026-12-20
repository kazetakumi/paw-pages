import type { RequestHandler } from '@sveltejs/kit';
import { asAnon } from '#lib/server/db';
import { dueEvent, icalendar } from '#lib/ical';

/**
 * Public feed, runs as anon. An unknown token gets an empty valid calendar, not a 404:
 * the answer is the same as for a real token with nothing due, so the URL cannot be used to test guesses.
 */
export const GET: RequestHandler = async ({ params }) => {
  const rows = await asAnon((tx) => tx`select entry_id, pet_name, kind, title, due_on::text as due_on from pawpages_calendar_feed(${params.token!})`);
  const body = icalendar(rows.map(dueEvent));
  return new Response(body, { headers: { 'content-type': 'text/calendar; charset=utf-8', 'cache-control': 'private, no-store' } });
};
