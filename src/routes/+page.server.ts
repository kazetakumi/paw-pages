import { redirect, type Actions, type ServerLoad } from '@sveltejs/kit';
import { asHandler } from '#lib/server/db';
import { signOut } from '#lib/server/session';

export const load: ServerLoad = async ({ locals }) => {
  const handler = locals.handler!;
  const [row] = await asHandler(handler.claims, (tx) => tx`select name from pawpages_handlers where id = ${handler.id}`);
  return { name: row?.name as string | undefined };
};

export const actions: Actions = {
  signOut: async ({ cookies }) => {
    await signOut(cookies);
    redirect(303, '/sign-in');
  }
};
