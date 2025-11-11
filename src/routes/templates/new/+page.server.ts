import { fail, redirect } from '@sveltejs/kit';
import { getUserSession } from '$lib/supabase.server';
import type { Actions, PageServerLoad } from './$types';
import type { Bean, TemplateInsert } from '$lib/types/database';

export const load: PageServerLoad = async (event) => {
  const { role } = await getUserSession(event);
  const supabase = event.locals.supabase;

  // Only admins can create templates
  if (role !== 'admin') {
    throw redirect(303, '/templates');
  }

  // Load beans for the dropdown
  const { data: beans, error } = await supabase
    .from('beans')
    .select('id, name')
    .eq('is_archived', false)
    .order('name');

  if (error) {
    console.error('Error loading beans:', error);
    return {
      beans: [] as Bean[]
    };
  }

  return {
    beans: (beans as Bean[]) || []
  };
};

export const actions: Actions = {
  default: async (event) => {
    const { role } = await getUserSession(event);
    const supabase = event.locals.supabase;
    const userId = event.locals.session?.user?.id;

    // Only admins can create templates
    if (role !== 'admin') {
      return fail(403, { error: 'Only admins can create templates' });
    }

    if (!userId) {
      return fail(401, { error: 'Not authenticated' });
    }

    const formData = await event.request.formData();

    const name = formData.get('name')?.toString().trim();
    const bean_id = formData.get('bean_id')?.toString() || null;
    const grind_setting = formData.get('grind_setting')?.toString().trim() || null;
    const coffee_weight_grams = formData.get('coffee_weight_grams')?.toString();
    const water_weight_grams = formData.get('water_weight_grams')?.toString();
    const water_temp_fahrenheit = formData.get('water_temp_fahrenheit')?.toString();
    const bloom_time_seconds = formData.get('bloom_time_seconds')?.toString();
    const notes = formData.get('notes')?.toString().trim() || null;

    // Validate required fields
    if (!name) {
      return fail(400, {
        error: 'Template name is required',
        name,
        bean_id,
        grind_setting,
        coffee_weight_grams,
        water_weight_grams,
        bloom_time_seconds,
        notes
      });
    }

    // Parse numeric values
    const coffeeWeight = coffee_weight_grams ? parseFloat(coffee_weight_grams) : null;
    const waterWeight = water_weight_grams ? parseFloat(water_weight_grams) : null;
    const waterTemp = water_temp_fahrenheit ? parseFloat(water_temp_fahrenheit) : null;
    const bloomTime = bloom_time_seconds ? parseInt(bloom_time_seconds) : null;

    // Insert template to database
    const templateData: TemplateInsert = {
      name,
      bean_id,
      grind_setting,
      coffee_weight_grams: coffeeWeight,
      water_weight_grams: waterWeight,
      water_temp_fahrenheit: waterTemp,
      bloom_time_seconds: bloomTime,
      notes,
      user_id: userId
    };

    const { data: template, error } = await (supabase
      .from('templates')
      .insert(templateData)
      .select()
      .single() as any);

    if (error) {
      console.error('Error creating template:', error);
      return fail(500, {
        error: 'Failed to create template. Please try again.',
        name,
        bean_id,
        grind_setting,
        coffee_weight_grams,
        water_weight_grams,
        bloom_time_seconds,
        notes
      });
    }

    // Redirect to templates list on success
    throw redirect(303, '/templates');
  }
};
