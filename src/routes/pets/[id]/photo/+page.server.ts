import { error, fail, redirect, type Actions, type ServerLoad } from '@sveltejs/kit';
import { asHandler } from '#lib/server/db';
import { accessToken } from '#lib/server/session';
import { deletePhoto, readPhoto, uploadPhoto } from '#lib/server/photos';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const find = (locals: App.Locals, id: string) =>
  UUID.test(id) ? asHandler(locals.handler!.claims, (tx) => tx`select id, name, photo_path from pawpages_pets where id = ${id}`).then(([p]) => p) : undefined;

export const load: ServerLoad = async ({ params, locals }) => {
  const pet = await find(locals, params.id!);
  if (!pet) error(404);
  return { id: pet.id as string, name: pet.name as string, photo: (pet.photo_path as string | null) };
};

export const actions: Actions = {
  default: async ({ params, locals, cookies, request }) => {
    const pet = await find(locals, params.id!);
    if (!pet) error(404);
    const photo = await readPhoto((await request.formData()).get('photo'));
    if (!photo) return fail(400, { error: 'Choose a photo.' });
    if ('error' in photo) return fail(400, { error: photo.error });
    const token = accessToken(cookies)!;
    const path = await uploadPhoto(token, pet.id, photo);
    if (!path) return fail(503, { error: 'The photo could not be saved. Try again.' });
    try {
      await asHandler(locals.handler!.claims, (tx) => tx`update pawpages_pets set photo_path = ${path} where id = ${pet.id}`);
    } catch (e) {
      console.error('save photo path failed', e);
      await deletePhoto(token, path);
      return fail(503, { error: 'The photo could not be saved. Try again.' });
    }
    if (pet.photo_path) await deletePhoto(token, pet.photo_path);
    redirect(303, '/');
  }
};
