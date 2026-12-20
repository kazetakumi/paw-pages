import { error, type RequestHandler } from '@sveltejs/kit';
import { asHandler } from '#lib/server/db';
import { accessToken } from '#lib/server/session';
import { fetchPhoto } from '#lib/server/photos';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const GET: RequestHandler = async ({ params, locals, cookies }) => {
  const token = accessToken(cookies);
  if (!locals.handler || !token) error(404);
  if (!UUID.test(params.pet_id!)) error(404);
  const [pet] = await asHandler(locals.handler.claims, (tx) => tx`select photo_path from pawpages_pets where id = ${params.pet_id!}`);
  if (!pet?.photo_path) error(404);
  const res = await fetchPhoto(token, pet.photo_path);
  if (!res.ok || !res.body) error(404);
  return new Response(res.body, {
    headers: { 'content-type': res.headers.get('content-type') ?? 'application/octet-stream', 'cache-control': 'private, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' }
  });
};
