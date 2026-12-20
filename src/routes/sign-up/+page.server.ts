import { fail, redirect, type Actions, type ServerLoad } from '@sveltejs/kit';
import { signUp } from '#lib/server/session';

export const load: ServerLoad = ({ locals }) => {
  if (locals.handler) redirect(303, '/');
};

export const actions: Actions = {
  default: async ({ request, cookies, url }) => {
    const form = await request.formData();
    const name = String(form.get('name') ?? '').trim();
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');
    if (!name) return fail(400, { name, email, error: 'Enter your name.' });
    if (!email) return fail(400, { name, email, error: 'Enter your email.' });
    if (password.length < 8) return fail(400, { name, email, error: 'Password must be at least 8 characters.' });
    let error: string | undefined;
    try {
      error = await signUp(cookies, url.origin, name, email, password);
    } catch {
      return fail(503, { name, email, error: 'Sign-up is unavailable, try again.' });
    }
    if (error) return fail(400, { name, email, error });
    return { sent: email };
  }
};
