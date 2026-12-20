import { error, redirect, type RequestHandler } from '@sveltejs/kit';
import { exchangeCode } from '#lib/server/session';

/** Landing route for an email link: swap ?code= for a session, then go to `next`. */
export const callback = (next: string, requested: string): RequestHandler => async ({ url, cookies }) => {
  const code = url.searchParams.get('code');
  if (!code || !(await exchangeCode(cookies, code).catch(() => error(503, 'Try again.')))) {
    error(400, `This link is invalid or expired. Open it in the browser where you ${requested}, or request a new one.`);
  }
  redirect(303, next);
};
