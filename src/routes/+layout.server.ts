import { getUserSession } from '$lib/supabase.server';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async (event) => {
  const { session, user, role } = await getUserSession(event);

  return {
    session,
    user,
    role
  };
};
