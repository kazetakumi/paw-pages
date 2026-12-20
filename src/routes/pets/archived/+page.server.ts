import type { ServerLoad } from '@sveltejs/kit';
import { asHandler } from '#lib/server/db';

export const load: ServerLoad = async ({ locals }) => {
  const pets = await asHandler(locals.handler!.claims, (tx) => tx`
    select id, name, archived_reason as reason from pawpages_pets where archived_at is not null order by archived_at desc`);
  return { pets: pets.map((p) => ({ id: p.id as string, name: p.name as string, reason: p.reason as string })) };
};
