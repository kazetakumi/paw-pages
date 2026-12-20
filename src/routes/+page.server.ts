import { asAnon } from '../lib/server/db';

export const load = async () => {
  const [row] = await asAnon((tx) => tx`select current_user as role, now()::date::text as today`);
  return { role: row.role as string, today: row.today as string };
};
