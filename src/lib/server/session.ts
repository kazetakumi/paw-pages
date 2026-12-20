import { COOKIE_NAME, SUPABASE_ANON_KEY, SUPABASE_URL } from '$app/env/private';
import type { Cookies } from '@sveltejs/kit';

const ACCESS = `${COOKIE_NAME}-access`;
const REFRESH = `${COOKIE_NAME}-refresh`;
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
