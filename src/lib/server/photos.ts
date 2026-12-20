import { SUPABASE_ANON_KEY, SUPABASE_URL } from '$app/env/private';
import { randomUUID } from 'node:crypto';

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const MAX_BYTES = 5 * 1024 * 1024; // bucket file_size_limit

const object = (path: string, authenticated = false) =>
  `${SUPABASE_URL}/storage/v1/object/${authenticated ? 'authenticated/' : ''}pet-photos/${path.split('/').map(encodeURIComponent).join('/')}`;
const headers = (token: string, extra: Record<string, string> = {}) => ({ apikey: SUPABASE_ANON_KEY!, authorization: `Bearer ${token}`, ...extra });

/** Read the file's real type from its first bytes. The client's type and name are not trusted. */
function sniff(b: Uint8Array) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { type: 'image/jpeg', ext: 'jpg' };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { type: 'image/png', ext: 'png' };
  if (String.fromCharCode(...b.slice(0, 4)) === 'RIFF' && String.fromCharCode(...b.slice(8, 12)) === 'WEBP') return { type: 'image/webp', ext: 'webp' };
}

/** Check a form file. Returns an error message, or the bytes and type to store. */
export async function readPhoto(file: FormDataEntryValue | null): Promise<{ error: string } | { bytes: Uint8Array; type: string; ext: string } | undefined> {
  if (!(file instanceof File) || file.size === 0) return;
  if (file.size > MAX_BYTES) return { error: 'The photo is larger than 5 MB.' };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = sniff(bytes);
  return kind ? { bytes, ...kind } : { error: 'Use a JPEG, PNG or WebP photo. HEIC is not supported.' };
}

/** Upload under {petId}/ with a server-made name. Returns the object path, or undefined on failure. */
export async function uploadPhoto(token: string, petId: string, photo: { bytes: Uint8Array; type: string; ext: string }) {
  const path = `${petId}/${randomUUID()}.${photo.ext}`;
  const res = await fetch(object(path), { method: 'POST', headers: headers(token, { 'content-type': photo.type }), body: photo.bytes as BodyInit });
  if (res.ok) return path;
  console.error('photo upload failed', res.status);
}

export const deletePhoto = (token: string, path: string) =>
  fetch(object(path), { method: 'DELETE', headers: headers(token) }).catch(() => {});

export const fetchPhoto = (token: string, path: string) => fetch(object(path, true), { headers: headers(token) });
