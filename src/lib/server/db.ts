import postgres from 'postgres';
import { DATABASE_URL } from '$app/env/private';

let client: ReturnType<typeof postgres> | undefined;
const sql = () => (client ??= postgres(DATABASE_URL ?? (() => { throw new Error('DATABASE_URL is not set'); })(), { max: 5 }));

type Tx = postgres.TransactionSql;

/** Run `fn` in a transaction as the signed-in handler, under RLS. */
export function asHandler<T>(claims: { sub: string; [key: string]: unknown }, fn: (tx: Tx) => Promise<T>): Promise<T> {
  return sql().begin(async (tx) => {
    await tx`set local role authenticated`;
    await tx`select set_config('request.jwt.claims', ${JSON.stringify({ ...claims, role: 'authenticated' })}, true)`;
    return fn(tx);
  }) as Promise<T>;
}

/** Run `fn` in a transaction as anon. */
export function asAnon<T>(fn: (tx: Tx) => Promise<T>): Promise<T> {
  return sql().begin(async (tx) => {
    await tx`set local role anon`;
    return fn(tx);
  }) as Promise<T>;
}
