import { fail, redirect, type Actions, type ServerLoad } from '@sveltejs/kit';
import { requestReset } from '#lib/server/session';

export const load: ServerLoad = ({ locals }) => {
  if (locals.handler) redirect(303, '/');
};

export const actions: Actions = {
  default: async ({ request, cookies, url }) => {
    const email = String(((await request.formData()).get('email')) ?? '').trim();
    if (!email) return fail(400, { email, error: 'Enter your email.' });
    let error: string | undefined;
    try {
      error = await requestReset(cookies, url.origin, email);
    } catch {
      error = 'Reset is unavailable, try again.';
    }
    if (error) return fail(503, { email, error });
    return { sent: true };
  }
};
