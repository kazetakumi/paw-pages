import { fail, redirect, type Actions } from '@sveltejs/kit';
import { setPassword } from '#lib/server/session';

export const actions: Actions = {
  default: async ({ request, cookies }) => {
    const password = String(((await request.formData()).get('password')) ?? '');
    if (password.length < 8) return fail(400, { error: 'Password must be at least 8 characters.' });
    let error: string | undefined;
    try {
      error = await setPassword(cookies, password);
    } catch {
      return fail(503, { error: 'Unavailable, try again.' });
    }
    if (error) return fail(400, { error });
    redirect(303, '/');
  }
};
