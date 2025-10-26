import { calculateAverageRating, calculateBrewRatio } from '$lib/utils';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  const supabase = locals.supabase;

  // Load all completed brews with relationships
  const { data: brews, error } = await supabase
    .from('brews')
    .select('*, beans(id, name, origin, roast_level), templates(id, name)')
    .eq('is_draft', false)
    .order('brew_date', { ascending: true });

  if (error) {
    console.error('Error loading brews:', error);
    return {
      summary: null,
      beanPerformance: [],
      templatePerformance: [],
      beanTemplateMatrix: {},
      weeklyTrends: [],
      error: 'Failed to load analytics data'
    };
  }

  const completedBrews = (brews || []) as any[];

  // Filter brews with ratings
  const ratedBrews = completedBrews.filter((brew) => calculateAverageRating(brew) !== null);

  // === Summary Statistics ===
  const totalBrews = completedBrews.length;
  const avgRating =
    ratedBrews.length > 0
      ? ratedBrews.reduce((sum, b) => sum + (calculateAverageRating(b) || 0), 0) / ratedBrews.length
      : 0;
  const successRate =
    ratedBrews.length > 0
      ? (ratedBrews.filter((b) => (calculateAverageRating(b) || 0) >= 4).length / ratedBrews.length) *
        100
      : 0;

  // Find best bean and template
  const beanRatings = new Map<string, { name: string; totalRating: number; count: number }>();
  const templateRatings = new Map<
    string,
    { name: string; totalRating: number; count: number }
  >();

  ratedBrews.forEach((brew) => {
    const rating = calculateAverageRating(brew) || 0;
    const beanId = brew.bean_id;
    const beanName = brew.beans?.name || 'Unknown';
    const templateId = brew.template_id || 'none';
    const templateName = brew.templates?.name || 'No Template';

    // Bean ratings
    if (!beanRatings.has(beanId)) {
      beanRatings.set(beanId, { name: beanName, totalRating: 0, count: 0 });
    }
    const beanData = beanRatings.get(beanId)!;
    beanData.totalRating += rating;
    beanData.count += 1;

    // Template ratings
    if (!templateRatings.has(templateId)) {
      templateRatings.set(templateId, { name: templateName, totalRating: 0, count: 0 });
    }
    const templateData = templateRatings.get(templateId)!;
    templateData.totalRating += rating;
    templateData.count += 1;
  });

  let bestBean = { name: 'N/A', avgRating: 0 };
  let bestTemplate = { name: 'N/A', avgRating: 0 };

  beanRatings.forEach((data) => {
    const avg = data.totalRating / data.count;
    if (avg > bestBean.avgRating) {
      bestBean = { name: data.name, avgRating: avg };
    }
  });

  templateRatings.forEach((data) => {
    const avg = data.totalRating / data.count;
    if (avg > bestTemplate.avgRating) {
      bestTemplate = { name: data.name, avgRating: avg };
    }
  });

  // Calculate average grind and ratio
  const grinds = completedBrews
    .map((b) => parseFloat(b.grind_setting))
    .filter((g) => !isNaN(g));
  const avgGrind = grinds.length > 0 ? grinds.reduce((a, b) => a + b, 0) / grinds.length : 0;

  const ratios = completedBrews.map((b) =>
    parseFloat(calculateBrewRatio(b.coffee_weight_grams, b.water_weight_grams).split(':')[0])
  );
  const avgRatio = ratios.length > 0 ? ratios.reduce((a, b) => a + b, 0) / ratios.length : 0;

  const experimentCount = completedBrews.filter((b) => b.is_experiment).length;

  const summary = {
    totalBrews,
    avgRating,
    successRate,
    bestBean,
    bestTemplate,
    avgGrind,
    avgRatio,
    experimentCount
  };

  // === Bean Performance ===
  const beanStats = new Map<
    string,
    {
      id: string;
      name: string;
      origin: string;
      roast_level: string;
      brewCount: number;
      totalRating: number;
      bestTemplate: string;
      bestTemplateRating: number;
      successCount: number;
      grindSum: number;
      grindCount: number;
    }
  >();

  completedBrews.forEach((brew) => {
    const beanId = brew.bean_id;
    if (!beanStats.has(beanId)) {
      beanStats.set(beanId, {
        id: beanId,
        name: brew.beans?.name || 'Unknown',
        origin: brew.beans?.origin || '',
        roast_level: brew.beans?.roast_level || '',
        brewCount: 0,
        totalRating: 0,
        bestTemplate: 'N/A',
        bestTemplateRating: 0,
        successCount: 0,
        grindSum: 0,
        grindCount: 0
      });
    }

    const stats = beanStats.get(beanId)!;
    stats.brewCount += 1;

    const rating = calculateAverageRating(brew);
    if (rating !== null) {
      stats.totalRating += rating;
      if (rating >= 4) stats.successCount += 1;
    }

    const grind = parseFloat(brew.grind_setting);
    if (!isNaN(grind)) {
      stats.grindSum += grind;
      stats.grindCount += 1;
    }
  });

  const beanPerformance = Array.from(beanStats.values())
    .map((stats) => ({
      id: stats.id,
      name: stats.name,
      origin: stats.origin,
      roast_level: stats.roast_level,
      brewCount: stats.brewCount,
      avgRating: stats.totalRating / stats.brewCount || 0,
      successRate: stats.brewCount > 0 ? (stats.successCount / stats.brewCount) * 100 : 0,
      avgGrind: stats.grindCount > 0 ? stats.grindSum / stats.grindCount : 0
    }))
    .sort((a, b) => b.avgRating - a.avgRating);

  // === Template Performance ===
  const templateStats = new Map<
    string,
    {
      id: string;
      name: string;
      brewCount: number;
      totalRating: number;
      bestBean: string;
      bestBeanRating: number;
      grindSum: number;
      grindCount: number;
    }
  >();

  completedBrews.forEach((brew) => {
    const templateId = brew.template_id || 'none';
    const templateName = brew.templates?.name || 'No Template';

    if (!templateStats.has(templateId)) {
      templateStats.set(templateId, {
        id: templateId,
        name: templateName,
        brewCount: 0,
        totalRating: 0,
        bestBean: 'N/A',
        bestBeanRating: 0,
        grindSum: 0,
        grindCount: 0
      });
    }

    const stats = templateStats.get(templateId)!;
    stats.brewCount += 1;

    const rating = calculateAverageRating(brew);
    if (rating !== null) {
      stats.totalRating += rating;
    }

    const grind = parseFloat(brew.grind_setting);
    if (!isNaN(grind)) {
      stats.grindSum += grind;
      stats.grindCount += 1;
    }
  });

  const templatePerformance = Array.from(templateStats.values())
    .map((stats) => ({
      id: stats.id,
      name: stats.name,
      brewCount: stats.brewCount,
      avgRating: stats.totalRating / stats.brewCount || 0,
      avgGrind: stats.grindCount > 0 ? stats.grindSum / stats.grindCount : 0
    }))
    .sort((a, b) => b.avgRating - a.avgRating);

  // === Bean × Template Matrix ===
  const matrix = new Map<
    string,
    {
      beanId: string;
      beanName: string;
      templateId: string;
      templateName: string;
      brewCount: number;
      totalRating: number;
      avgGrind: number;
      grindCount: number;
    }
  >();

  ratedBrews.forEach((brew) => {
    const key = `${brew.bean_id}-${brew.template_id || 'none'}`;
    if (!matrix.has(key)) {
      matrix.set(key, {
        beanId: brew.bean_id,
        beanName: brew.beans?.name || 'Unknown',
        templateId: brew.template_id || 'none',
        templateName: brew.templates?.name || 'No Template',
        brewCount: 0,
        totalRating: 0,
        avgGrind: 0,
        grindCount: 0
      });
    }

    const cell = matrix.get(key)!;
    cell.brewCount += 1;
    cell.totalRating += calculateAverageRating(brew) || 0;

    const grind = parseFloat(brew.grind_setting);
    if (!isNaN(grind)) {
      cell.avgGrind += grind;
      cell.grindCount += 1;
    }
  });

  const beanTemplateMatrix = Array.from(matrix.values()).map((cell) => ({
    beanId: cell.beanId,
    beanName: cell.beanName,
    templateId: cell.templateId,
    templateName: cell.templateName,
    brewCount: cell.brewCount,
    avgRating: cell.totalRating / cell.brewCount,
    avgGrind: cell.grindCount > 0 ? cell.avgGrind / cell.grindCount : 0
  }));

  // === Weekly Trends ===
  const weeklyData = new Map<string, { totalRating: number; count: number }>();

  ratedBrews.forEach((brew) => {
    const date = new Date(brew.brew_date);
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay()); // Start of week (Sunday)
    const weekKey = weekStart.toISOString().split('T')[0];

    if (!weeklyData.has(weekKey)) {
      weeklyData.set(weekKey, { totalRating: 0, count: 0 });
    }

    const week = weeklyData.get(weekKey)!;
    week.totalRating += calculateAverageRating(brew) || 0;
    week.count += 1;
  });

  const weeklyTrends = Array.from(weeklyData.entries())
    .map(([week, data]) => ({
      week,
      avgRating: data.totalRating / data.count,
      brewCount: data.count
    }))
    .sort((a, b) => a.week.localeCompare(b.week));

  // === Scatter Plot Data (for grind vs rating analysis) ===
  const scatterData = ratedBrews
    .map((brew) => {
      const grind = parseFloat(brew.grind_setting);
      if (isNaN(grind)) return null;

      return {
        brewId: brew.id,
        beanId: brew.bean_id,
        beanName: brew.beans?.name || 'Unknown',
        templateId: brew.template_id || 'none',
        templateName: brew.templates?.name || 'No Template',
        grind,
        rating: calculateAverageRating(brew) || 0,
        brewDate: brew.brew_date
      };
    })
    .filter((d) => d !== null);

  // Get unique beans and templates for filter dropdowns
  const uniqueBeans = Array.from(
    new Set(completedBrews.map((b) => JSON.stringify({ id: b.bean_id, name: b.beans?.name })))
  )
    .map((s) => JSON.parse(s))
    .sort((a, b) => a.name.localeCompare(b.name));

  const uniqueTemplates = Array.from(
    new Set(
      completedBrews.map((b) =>
        JSON.stringify({
          id: b.template_id || 'none',
          name: b.templates?.name || 'No Template'
        })
      )
    )
  )
    .map((s) => JSON.parse(s))
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    summary,
    beanPerformance,
    templatePerformance,
    beanTemplateMatrix,
    weeklyTrends,
    scatterData,
    uniqueBeans,
    uniqueTemplates
  };
};

export const actions: Actions = {
  exportCSV: async ({ locals }) => {
    const supabase = locals.supabase;

    // Load all brews for export
    const { data: brews } = await supabase
      .from('brews')
      .select('*, beans(name, origin, roast_level), templates(name)')
      .order('brew_date', { ascending: false });

    if (!brews) {
      return { error: 'Failed to export data' };
    }

    // Generate CSV
    const headers = [
      'id',
      'brew_date',
      'bean_name',
      'bean_origin',
      'bean_roast_level',
      'template_name',
      'grind_setting',
      'coffee_grams',
      'water_grams',
      'brew_ratio',
      'bloom_time_sec',
      'total_time_sec',
      'rating_sweetness',
      'rating_acidity',
      'rating_body',
      'rating_aftertaste',
      'avg_rating',
      'notes',
      'blend_details',
      'is_experiment',
      'experiment_name',
      'is_draft'
    ];

    const rows = brews.map((brew: any) => {
      const avgRating = calculateAverageRating(brew);
      const ratio = calculateBrewRatio(brew.coffee_weight_grams, brew.water_weight_grams);

      return [
        brew.id,
        brew.brew_date,
        brew.beans?.name || '',
        brew.beans?.origin || '',
        brew.beans?.roast_level || '',
        brew.templates?.name || '',
        brew.grind_setting,
        brew.coffee_weight_grams,
        brew.water_weight_grams,
        ratio,
        brew.bloom_time_seconds || '',
        brew.total_brew_time_seconds || '',
        brew.rating_sweetness || '',
        brew.rating_acidity || '',
        brew.rating_body || '',
        brew.rating_aftertaste || '',
        avgRating?.toFixed(2) || '',
        brew.notes || '',
        brew.blend_details || '',
        brew.is_experiment ? 'true' : 'false',
        brew.experiment_name || '',
        brew.is_draft ? 'true' : 'false'
      ];
    });

    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');

    return {
      success: true,
      csv,
      filename: `brewery-export-${new Date().toISOString().split('T')[0]}.csv`
    };
  }
};
