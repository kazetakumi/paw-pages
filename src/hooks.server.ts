import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { getHandler } from '#lib/server/session';

const AUTH_PAGES = ['/auth/confirm', '/auth/recovery', '/sign-in', '/sign-up', '/reset-password'];

export const handle: Handle = async ({ event, resolve }) => {
  event.locals.handler = await getHandler(event.cookies);
  const { pathname } = event.url;
  const isAuthPage = AUTH_PAGES.includes(pathname) || pathname.startsWith('/cal/'); // /cal/ is the token feed, no session
  if (!event.locals.handler && !isAuthPage) redirect(303, '/sign-in');
  return resolve(event);
};
