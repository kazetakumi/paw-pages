import { createHash } from 'node:crypto';
import { error, type RequestHandler } from '@sveltejs/kit';
import { asHandler } from '#lib/server/db';
import { accessToken } from '#lib/server/session';
import { UUID, fetchPhoto } from '#lib/server/photos';

export const GET: RequestHandler = async ({ params, locals, cookies, request }) => {
  const token = accessToken(cookies);
  if (!locals.handler || !token) error(404);
  if (!UUID.test(params.pet_id!)) error(404);
  const [pet] = await asHandler(locals.handler.claims, (tx) => tx`select photo_path from pawpages_pets where id = ${params.pet_id!}`);
  if (!pet?.photo_path) error(404);
  const etag = `"${createHash('sha1').update(pet.photo_path).digest('base64url')}"`;
  if (request.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers: { etag, 'cache-control': 'private, no-cache' } });
  const res = await fetchPhoto(token, pet.photo_path);
  if (!res.ok || !res.body) error(404);
  return new Response(res.body, {
    headers: { 'content-type': res.headers.get('content-type') ?? 'application/octet-stream', etag, 'cache-control': 'private, no-cache', 'x-content-type-options': 'nosniff' }
  });
};
