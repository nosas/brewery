import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  const supabase = locals.supabase;

  // Load recent brews for the home page
  const { data: brews, error } = await supabase
    .from('brews')
    .select('*, beans(id, name, origin, roast_level), templates(id, name)')
    .order('brew_date', { ascending: false })
    .limit(10);

  if (error) {
    console.error('Error loading brews:', error);
    return {
      brews: [] as any[]
    };
  }

  return {
    brews: (brews as any[]) || []
  };
};
