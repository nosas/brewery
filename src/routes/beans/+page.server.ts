import type { PageServerLoad } from './$types';
import type { Bean } from '$lib/types/database';

export const load: PageServerLoad = async ({ url, locals }) => {
  const supabase = locals.supabase;

  // Check if we should show archived beans
  const showArchived = url.searchParams.get('archived') === 'true';

  // Load beans based on archive filter
  let query = supabase.from('beans').select('*');

  if (!showArchived) {
    query = query.eq('is_archived', false);
  }

  const { data: beans, error } = await query.order('created_at', { ascending: false });

  if (error) {
    console.error('Error loading beans:', error);
    return {
      beans: [] as Bean[],
      showArchived,
      error: 'Failed to load beans'
    };
  }

  return {
    beans: (beans as Bean[]) || [],
    showArchived
  };
};
