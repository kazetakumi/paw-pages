import { error, redirect, type RequestHandler } from '@sveltejs/kit';
import { exchangeCode } from '#lib/server/session';

export const GET: RequestHandler = async ({ url, cookies }) => {
  const code = url.searchParams.get('code');
  if (!code || !(await exchangeCode(cookies, code).catch(() => error(503, 'Try again.')))) {
    error(400, 'This link is invalid or expired. Open it in the browser where you signed up, or request a new one.');
  }
  redirect(303, '/reset-password/new');
};
