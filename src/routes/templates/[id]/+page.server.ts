import { error, fail, redirect } from '@sveltejs/kit';
import { getUserSession } from '$lib/supabase.server';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
  const supabase = locals.supabase;

  // Load template with bean info
  const { data: template, error: fetchError} = await supabase
    .from('templates')
    .select('*, beans(id, name, origin, roast_level)')
    .eq('id', params.id)
    .single();

  if (fetchError || !template) {
    throw error(404, 'Template not found');
  }

  // Load all beans for the bean dropdown in edit mode
  const { data: beans } = await supabase
    .from('beans')
    .select('id, name')
    .eq('is_archived', false)
    .order('name');

  return {
    template: template as any,
    beans: (beans as any[]) || []
  };
};

export const actions: Actions = {
  update: async (event) => {
    const { role } = await getUserSession(event);
    const supabase = event.locals.supabase;

    // Only admins can update templates
    if (role !== 'admin') {
      return fail(403, { error: 'Only admins can update templates' });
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

    if (!name) {
      return fail(400, { error: 'Template name is required' });
    }

    const updateData: any = {
      name,
      bean_id,
      grind_setting,
      coffee_weight_grams: coffee_weight_grams ? parseFloat(coffee_weight_grams) : null,
      water_weight_grams: water_weight_grams ? parseFloat(water_weight_grams) : null,
      water_temp_fahrenheit: water_temp_fahrenheit ? parseFloat(water_temp_fahrenheit) : null,
      bloom_time_seconds: bloom_time_seconds ? parseInt(bloom_time_seconds) : null,
      notes
    };

    const { error: updateError } = await (supabase
      .from('templates')
      .update(updateData)
      .eq('id', event.params.id) as any);

    if (updateError) {
      console.error('Error updating template:', updateError);
      return fail(500, { error: 'Failed to update template. Please try again.' });
    }

    return { success: true };
  },

  delete: async (event) => {
    const { role } = await getUserSession(event);
    const supabase = event.locals.supabase;

    // Only admins can delete templates
    if (role !== 'admin') {
      return fail(403, { error: 'Only admins can delete templates' });
    }

    const { error: deleteError } = await (supabase
      .from('templates')
      .delete()
      .eq('id', event.params.id) as any);

    if (deleteError) {
      console.error('Error deleting template:', deleteError);
      return fail(500, { error: 'Failed to delete template. Please try again.' });
    }

    throw redirect(303, '/templates');
  }
};
