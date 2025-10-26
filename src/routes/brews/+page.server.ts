import { calculateAverageRating } from '$lib/utils';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals }) => {
  const supabase = locals.supabase;

  // Get filter parameters from URL
  const searchQuery = url.searchParams.get('q') || null;
  const beanIds = url.searchParams.get('beans')?.split(',').filter(Boolean) || [];
  const templateId = url.searchParams.get('template') || null;
  const minRating = url.searchParams.get('rating') || null;
  const dateFrom = url.searchParams.get('from') || null;
  const dateTo = url.searchParams.get('to') || null;
  const showDrafts = url.searchParams.get('drafts');
  const showExperiments = url.searchParams.get('experiments') === 'true';

  // Build query with filters
  let query = supabase
    .from('brews')
    .select('*, beans(id, name, origin, roast_level), templates(id, name)');

  // Apply filters
  if (beanIds.length > 0) {
    query = query.in('bean_id', beanIds);
  }

  if (templateId) {
    query = query.eq('template_id', templateId);
  }

  if (dateFrom) {
    query = query.gte('brew_date', dateFrom);
  }

  if (dateTo) {
    query = query.lte('brew_date', dateTo);
  }

  if (showDrafts === 'only') {
    query = query.eq('is_draft', true);
  } else if (showDrafts === 'hide') {
    query = query.eq('is_draft', false);
  }

  if (showExperiments) {
    query = query.eq('is_experiment', true);
  }

  const { data: brews, error } = await query
    .order('brew_date', { ascending: false })
    .limit(100);

  if (error) {
    console.error('Error loading brews:', error);
    return {
      brews: [] as any[],
      beans: [] as any[],
      templates: [] as any[],
      filters: {},
      error: 'Failed to load brews'
    };
  }

  // Filter by rating and search client-side
  let filteredBrews = brews || [];

  // Search filter (searches bean name, notes, experiment name)
  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    filteredBrews = filteredBrews.filter((brew: any) => {
      const beanName = brew.beans?.name?.toLowerCase() || '';
      const notes = brew.notes?.toLowerCase() || '';
      const experimentName = brew.experiment_name?.toLowerCase() || '';
      const blendDetails = brew.blend_details?.toLowerCase() || '';

      return (
        beanName.includes(query) ||
        notes.includes(query) ||
        experimentName.includes(query) ||
        blendDetails.includes(query)
      );
    });
  }

  // Rating filter
  if (minRating) {
    const minRatingNum = parseFloat(minRating);
    filteredBrews = filteredBrews.filter((brew: any) => {
      const avg = calculateAverageRating(brew);
      return avg !== null && avg >= minRatingNum;
    });
  }

  // Load beans and templates for filter dropdowns
  const [beansResult, templatesResult] = await Promise.all([
    supabase.from('beans').select('id, name').eq('is_archived', false).order('name'),
    supabase.from('templates').select('id, name').order('name')
  ]);

  return {
    brews: filteredBrews as any[],
    beans: (beansResult.data as any[]) || [],
    templates: (templatesResult.data as any[]) || [],
    filters: {
      searchQuery,
      beanIds,
      templateId,
      minRating,
      dateFrom,
      dateTo,
      showDrafts,
      showExperiments
    }
  };
};
