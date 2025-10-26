import { error, fail } from '@sveltejs/kit';
import { getUserSession } from '$lib/supabase.server';
import type { PageServerLoad, Actions } from './$types';
import type { Bean } from '$lib/types/database';

export const load: PageServerLoad = async ({ params, locals }) => {
  const supabase = locals.supabase;

  const { data: bean, error: fetchError } = await supabase
    .from('beans')
    .select('*')
    .eq('id', params.id)
    .single();

  if (fetchError || !bean) {
    throw error(404, 'Bean not found');
  }

  return {
    bean: bean as Bean
  };
};

export const actions: Actions = {
  update: async (event) => {
    const { role } = await getUserSession(event);
    const supabase = event.locals.supabase;

    // Only admins can update beans
    if (role !== 'admin') {
      return fail(403, { error: 'Only admins can update beans' });
    }

    const formData = await event.request.formData();

    const name = formData.get('name')?.toString().trim();
    const origin = formData.get('origin')?.toString().trim() || null;
    const roast_level = formData.get('roast_level')?.toString() || null;
    const roaster = formData.get('roaster')?.toString().trim() || null;
    const roast_date = formData.get('roast_date')?.toString() || null;
    const purchase_date = formData.get('purchase_date')?.toString() || null;
    const blend_composition = formData.get('blend_composition')?.toString().trim() || null;
    const notes = formData.get('notes')?.toString().trim() || null;

    if (!name) {
      return fail(400, { error: 'Bean name is required' });
    }

    const { error: updateError } = await (supabase
      .from('beans')
      .update({
        name,
        origin,
        roast_level: roast_level as 'light' | 'medium' | 'dark' | null,
        roaster,
        roast_date,
        purchase_date,
        blend_composition,
        notes
      })
      .eq('id', event.params.id) as any);

    if (updateError) {
      console.error('Error updating bean:', updateError);
      return fail(500, { error: 'Failed to update bean. Please try again.' });
    }

    return { success: true };
  },

  archive: async (event) => {
    const { role } = await getUserSession(event);
    const supabase = event.locals.supabase;

    // Only admins can archive beans
    if (role !== 'admin') {
      return fail(403, { error: 'Only admins can archive beans' });
    }

    const { error: updateError } = await (supabase
      .from('beans')
      .update({ is_archived: true })
      .eq('id', event.params.id) as any);

    if (updateError) {
      console.error('Error archiving bean:', updateError);
      return fail(500, { error: 'Failed to archive bean. Please try again.' });
    }

    return { success: true, archived: true };
  },

  unarchive: async (event) => {
    const { role } = await getUserSession(event);
    const supabase = event.locals.supabase;

    // Only admins can unarchive beans
    if (role !== 'admin') {
      return fail(403, { error: 'Only admins can unarchive beans' });
    }

    const { error: updateError } = await (supabase
      .from('beans')
      .update({ is_archived: false })
      .eq('id', event.params.id) as any);

    if (updateError) {
      console.error('Error unarchiving bean:', updateError);
      return fail(500, { error: 'Failed to unarchive bean. Please try again.' });
    }

    return { success: true, unarchived: true };
  }
};
