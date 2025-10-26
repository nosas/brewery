import type { PageServerLoad } from './$types';
import type { Template } from '$lib/types/database';

export const load: PageServerLoad = async ({ locals }) => {
  const supabase = locals.supabase;

  // Load all templates with associated bean information
  const { data: templates, error } = await supabase
    .from('templates')
    .select('*, beans(id, name, origin, roast_level)')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error loading templates:', error);
    return {
      templates: [] as Template[],
      error: 'Failed to load templates'
    };
  }

  return {
    templates: (templates as any[]) || []
  };
};
