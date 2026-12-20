import { fail, redirect, type Actions, type ServerLoad } from '@sveltejs/kit';
import { signIn } from '#lib/server/session';

export const load: ServerLoad = ({ locals }) => {
  if (locals.handler) redirect(303, '/');
};

export const actions: Actions = {
  default: async ({ request, cookies }) => {
    const form = await request.formData();
    const email = String(form.get('email') ?? '').trim();
    if (!(await signIn(cookies, email, String(form.get('password') ?? '')))) {
      return fail(400, { email, error: 'Wrong email or password.' });
    }
    redirect(303, '/');
  }
};
