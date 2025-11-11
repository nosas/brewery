import { fail, redirect } from '@sveltejs/kit';
import { getUserSession } from '$lib/supabase.server';
import type { Actions, PageServerLoad } from './$types';
import type { Bean, BrewInsert } from '$lib/types/database';

export const load: PageServerLoad = async (event) => {
  const { role } = await getUserSession(event);
  const supabase = event.locals.supabase;

  // Only admins can create brews
  if (role !== 'admin') {
    throw redirect(303, '/');
  }

  // Load beans and templates for dropdowns
  const [beansResult, templatesResult] = await Promise.all([
    supabase.from('beans').select('id, name').eq('is_archived', false).order('name'),
    supabase.from('templates').select('*').order('name')
  ]);

  if (beansResult.error) {
    console.error('Error loading beans:', beansResult.error);
  }

  if (templatesResult.error) {
    console.error('Error loading templates:', templatesResult.error);
  }

  return {
    beans: (beansResult.data as Bean[]) || [],
    templates: (templatesResult.data as any[]) || []
  };
};

export const actions: Actions = {
  default: async (event) => {
    const { role } = await getUserSession(event);
    const supabase = event.locals.supabase;
    const userId = event.locals.session?.user?.id;

    // Only admins can create brews
    if (role !== 'admin') {
      return fail(403, { error: 'Only admins can create brews' });
    }

    if (!userId) {
      return fail(401, { error: 'Not authenticated' });
    }

    const formData = await event.request.formData();

    const bean_id = formData.get('bean_id')?.toString();
    const template_id = formData.get('template_id')?.toString() || null;
    const grind_setting = formData.get('grind_setting')?.toString().trim();
    const coffee_weight_grams = formData.get('coffee_weight_grams')?.toString();
    const water_weight_grams = formData.get('water_weight_grams')?.toString();
    const water_temp_fahrenheit = formData.get('water_temp_fahrenheit')?.toString();
    const blend_details = formData.get('blend_details')?.toString().trim() || null;
    const total_brew_time_seconds = formData.get('total_brew_time_seconds')?.toString();
    const bloom_time_seconds = formData.get('bloom_time_seconds')?.toString();
    const is_experiment = formData.get('is_experiment')?.toString() === 'true';
    const experiment_name = formData.get('experiment_name')?.toString().trim() || null;
    const experiment_variables = formData.get('experiment_variables')?.toString().trim() || null;

    // Validate required fields
    if (!bean_id) {
      return fail(400, {
        error: 'Bean selection is required',
        bean_id,
        template_id,
        grind_setting,
        coffee_weight_grams,
        water_weight_grams,
        total_brew_time_seconds,
        bloom_time_seconds
      });
    }

    if (!grind_setting) {
      return fail(400, {
        error: 'Grind setting is required',
        bean_id,
        template_id,
        grind_setting,
        coffee_weight_grams,
        water_weight_grams,
        total_brew_time_seconds,
        bloom_time_seconds
      });
    }

    if (!coffee_weight_grams || !water_weight_grams) {
      return fail(400, {
        error: 'Coffee and water weights are required',
        bean_id,
        template_id,
        grind_setting,
        coffee_weight_grams,
        water_weight_grams,
        total_brew_time_seconds,
        bloom_time_seconds
      });
    }

    // Parse numeric values
    const coffeeWeight = parseFloat(coffee_weight_grams);
    const waterWeight = parseFloat(water_weight_grams);
    const waterTemp = water_temp_fahrenheit ? parseFloat(water_temp_fahrenheit) : null;
    const totalTime = total_brew_time_seconds ? parseInt(total_brew_time_seconds) : null;
    const bloomTime = bloom_time_seconds ? parseInt(bloom_time_seconds) : null;

    // Insert brew to database as draft
    const brewData: BrewInsert = {
      bean_id,
      template_id,
      grind_setting,
      coffee_weight_grams: coffeeWeight,
      water_weight_grams: waterWeight,
      water_temp_fahrenheit: waterTemp,
      blend_details,
      total_brew_time_seconds: totalTime,
      bloom_time_seconds: bloomTime,
      is_experiment,
      experiment_name,
      experiment_variables,
      is_draft: true, // Always save as draft initially
      user_id: userId
    };

    const { data: brew, error } = await (supabase
      .from('brews')
      .insert(brewData)
      .select()
      .single() as any);

    if (error) {
      console.error('Error creating brew:', error);
      return fail(500, {
        error: 'Failed to create brew. Please try again.',
        bean_id,
        template_id,
        grind_setting,
        coffee_weight_grams,
        water_weight_grams,
        total_brew_time_seconds,
        bloom_time_seconds
      });
    }

    // Save experimental fields if this is an experiment
    if (is_experiment) {
      const experimental_fields = formData.getAll('experimental_fields');

      if (experimental_fields.length > 0) {
        const experimentalFieldsData = experimental_fields.map(field => ({
          brew_id: brew.id,
          field_name: field.toString()
        }));

        const { error: fieldsError } = await supabase
          .from('experimental_fields')
          .insert(experimentalFieldsData);

        if (fieldsError) {
          console.error('Error saving experimental fields:', fieldsError);
          // Don't fail the entire operation, just log the error
        }
      }
    }

    // Redirect to home page on success
    throw redirect(303, '/');
  }
};
