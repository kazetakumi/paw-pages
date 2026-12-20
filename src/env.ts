import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
  DATABASE_URL: { schema: (value) => value },
  SUPABASE_URL: { schema: (value) => value },
  SUPABASE_ANON_KEY: { schema: (value) => value },
  COOKIE_NAME: { schema: (value) => value }
});
