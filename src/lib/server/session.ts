import { COOKIE_NAME, SUPABASE_ANON_KEY, SUPABASE_URL } from '$app/env/private';
import type { Cookies } from '@sveltejs/kit';
import { createHash, randomBytes } from 'node:crypto';

const ACCESS = `${COOKIE_NAME}-access`;
const REFRESH = `${COOKIE_NAME}-refresh`;
const PKCE = `${COOKIE_NAME}-pkce`;
const opts = { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 30 } as const;

type Tokens = { access_token: string; refresh_token: string };

const anonKey = () => SUPABASE_ANON_KEY ?? (() => { throw new Error('SUPABASE_ANON_KEY is not set'); })();

const auth = (path: string, init: RequestInit & { token?: string } = {}) =>
  fetch(`${SUPABASE_URL}/auth/v1/${path}`, {
    ...init,
    headers: { apikey: anonKey(), 'content-type': 'application/json', ...(init.token && { authorization: `Bearer ${init.token}` }) }
  });

const claimsOf = (jwt: string): { sub: string; exp: number; [key: string]: unknown } =>
  JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString());

export function setSession(cookies: Cookies, t: Tokens) {
  cookies.set(ACCESS, t.access_token, opts);
  cookies.set(REFRESH, t.refresh_token, opts);
}

/** Sign in with email and password. Returns false on bad credentials; throws when Supabase is unavailable. */
export async function signIn(cookies: Cookies, email: string, password: string) {
  const res = await auth('token?grant_type=password', { method: 'POST', body: JSON.stringify({ email, password }) });
  if (res.status === 400 || res.status === 401) return false;
  if (!res.ok) throw new Error(`sign-in failed: ${res.status}`);
  setSession(cookies, await res.json());
  return true;
}

/** Make a PKCE verifier and challenge. Call save() only after Supabase accepts the request. */
function pkce(cookies: Cookies) {
  const verifier = randomBytes(32).toString('base64url');
  return {
    code_challenge: createHash('sha256').update(verifier).digest('base64url'),
    code_challenge_method: 's256',
    save: () => cookies.set(PKCE, verifier, { ...opts, maxAge: 60 * 60 })
  };
}

const failure = async (res: Response, what: string) => {
  if (res.status === 429) return 'Too many requests. Try again later.';
  if (res.status >= 500) throw new Error(`${what} failed: ${res.status}`);
  return ((await res.json().catch(() => ({}))).msg as string | undefined) ?? 'Request was rejected.';
};

/** Create an account. Returns an error message, or undefined when the confirmation email is on its way. */
export async function signUp(cookies: Cookies, origin: string, name: string, email: string, password: string) {
  const { save, ...challenge } = pkce(cookies);
  const res = await auth(`signup?redirect_to=${encodeURIComponent(origin + '/auth/confirm')}`, {
    method: 'POST',
    body: JSON.stringify({ email, password, data: { name }, ...challenge })
  });
  if (!res.ok) {
    const body = await res.clone().json().catch(() => ({}));
    if (body.error_code === 'user_already_exists') return 'That email is already in use.';
    return failure(res, 'sign-up');
  }
  if (!(await res.json()).identities?.length) return 'That email is already in use.'; // fake success for a confirmed email
  save();
}

/** Ask for a reset email. Throws only on outages. */
export async function requestReset(cookies: Cookies, origin: string, email: string) {
  const { save, ...challenge } = pkce(cookies);
  const res = await auth(`recover?redirect_to=${encodeURIComponent(origin + '/auth/recovery')}`, {
    method: 'POST',
    body: JSON.stringify({ email, ...challenge })
  });
  if (res.ok) save();
  // Supabase rate-limits only existing accounts, so 429 must look like success too.
  if (res.ok || (res.status >= 400 && res.status < 500)) return;
  throw new Error(`reset failed: ${res.status}`);
}

/** Swap the ?code= from a confirmation or recovery link for a session. Returns false when the link is not valid. */
export async function exchangeCode(cookies: Cookies, code: string) {
  const verifier = cookies.get(PKCE);
  if (!verifier) return false;
  const res = await auth('token?grant_type=pkce', { method: 'POST', body: JSON.stringify({ auth_code: code, code_verifier: verifier }) });
  if (res.status >= 400 && res.status < 500) return false;
  if (!res.ok) throw new Error(`code exchange failed: ${res.status}`);
  cookies.delete(PKCE, opts);
  setSession(cookies, await res.json());
  return true;
}

/** Set a new password for the signed-in owner. Returns an error message, or undefined on success. */
export async function setPassword(cookies: Cookies, password: string) {
  const res = await auth('user', { method: 'PUT', token: cookies.get(ACCESS), body: JSON.stringify({ password }) });
  if (!res.ok) return failure(res, 'password update');
}

/** The signed-in owner's access token. Call after getHandler, which refreshes it. */
export const accessToken = (cookies: Cookies) => cookies.get(ACCESS);

export async function signOut(cookies: Cookies) {
  const token = cookies.get(ACCESS);
  cookies.delete(ACCESS, opts);
  cookies.delete(REFRESH, opts);
  if (token) await auth('logout?scope=local', { method: 'POST', token }).catch(() => {});
}

/**
 * Read the session cookies. Refresh when the access token is expired or rejected.
 * The token is checked with Supabase (GET /auth/v1/user) because the project's JWT
 * signing key is not known to this app; this is one extra call per request.
 */
export async function getHandler(cookies: Cookies): Promise<App.Locals['handler']> {
  let access = cookies.get(ACCESS);
  const refresh = cookies.get(REFRESH);
  if (!access && !refresh) return;

  let claims: ReturnType<typeof claimsOf> | undefined;
  try {
    if (access) {
      const c = claimsOf(access);
      if (c.exp * 1000 > Date.now() && (await auth('user', { token: access })).ok) claims = c;
    }
  } catch {}

  if (!claims && refresh) {
    const res = await auth('token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: refresh }) });
    if (res.ok) {
      const t: Tokens = await res.json();
      setSession(cookies, t);
      claims = claimsOf(t.access_token);
    } else if (res.status !== 400 && res.status !== 401) {
      throw new Error(`token refresh failed: ${res.status}`); // outage: keep the cookies
    }
  }
  if (!claims) {
    cookies.delete(ACCESS, opts);
    cookies.delete(REFRESH, opts);
    return;
  }
  return { id: claims.sub, claims };
}
