import type { Actions, ServerLoad } from '@sveltejs/kit';
import { randomBytes } from 'node:crypto';
import { asHandler } from '#lib/server/db';

const newToken = () => randomBytes(32).toString('base64url');

/** The handler's feed token, created the first time the page opens. */
export const load: ServerLoad = async ({ locals, url }) => {
  const handler = locals.handler!;
  const token = await asHandler(handler.claims, async (tx) => {
    await tx`insert into pawpages_calendar_feeds (handler_id, token) values (${handler.id}, ${newToken()}) on conflict (handler_id) do nothing`;
    const [row] = await tx`select token from pawpages_calendar_feeds where handler_id = ${handler.id}`;
    return row.token as string;
  });
  const https = `${url.origin}/cal/${token}.ics`;
  return { https, webcal: https.replace(/^https?:/, 'webcal:') };
};

export const actions: Actions = {
  reset: async ({ locals }) => {
    const handler = locals.handler!;
    await asHandler(handler.claims, (tx) =>
      tx`update pawpages_calendar_feeds set token = ${newToken()}, created_at = now() where handler_id = ${handler.id}`);
  }
};
