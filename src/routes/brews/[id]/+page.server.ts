import { error, fail, redirect } from '@sveltejs/kit';
import { getUserSession } from '$lib/supabase.server';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async (event) => {
  const supabase = event.locals.supabase;
  const { role } = await getUserSession(event);

  const { data: brew, error: fetchError } = await supabase
    .from('brews')
    .select('*, beans(id, name, origin, roast_level), templates(id, name), experimental_fields(field_name)')
    .eq('id', event.params.id)
    .single();

  if (fetchError || !brew) {
    throw error(404, 'Brew not found');
  }

  // Load images for this brew
  const { data: images } = await supabase
    .from('brew_images')
    .select('*')
    .eq('brew_id', event.params.id)
    .order('created_at', { ascending: false });

  return {
    brew: brew as any,
    images: (images as any[]) || [],
    role
  };
};

export const actions: Actions = {
  update: async (event) => {
    const { role } = await getUserSession(event);
    const supabase = event.locals.supabase;

    // Only admins can update brews
    if (role !== 'admin') {
      return fail(403, { error: 'Only admins can update brews' });
    }

    const formData = await event.request.formData();

    const grind_setting = formData.get('grind_setting')?.toString().trim();
    const coffee_weight_grams = formData.get('coffee_weight_grams')?.toString();
    const water_weight_grams = formData.get('water_weight_grams')?.toString();
    const water_temp_fahrenheit = formData.get('water_temp_fahrenheit')?.toString();
    const blend_details = formData.get('blend_details')?.toString().trim() || null;
    const total_brew_time_seconds = formData.get('total_brew_time_seconds')?.toString();
    const bloom_time_seconds = formData.get('bloom_time_seconds')?.toString();
    const is_experiment = formData.get('is_experiment') === 'on';
    const experiment_name = formData.get('experiment_name')?.toString().trim() || null;
    const experiment_variables = formData.get('experiment_variables')?.toString().trim() || null;
    const rating_sweetness = formData.get('rating_sweetness')?.toString();
    const rating_acidity = formData.get('rating_acidity')?.toString();
    const rating_body = formData.get('rating_body')?.toString();
    const rating_aftertaste = formData.get('rating_aftertaste')?.toString();
    const notes = formData.get('notes')?.toString().trim() || null;

    // Validate required fields
    if (!grind_setting || !coffee_weight_grams || !water_weight_grams) {
      return fail(400, {
        error: 'Grind setting, coffee weight, and water weight are required'
      });
    }

    // Parse values
    const updateData: any = {
      grind_setting,
      coffee_weight_grams: parseFloat(coffee_weight_grams),
      water_weight_grams: parseFloat(water_weight_grams),
      water_temp_fahrenheit: water_temp_fahrenheit ? parseFloat(water_temp_fahrenheit) : null,
      blend_details,
      total_brew_time_seconds: total_brew_time_seconds ? parseInt(total_brew_time_seconds) : null,
      bloom_time_seconds: bloom_time_seconds ? parseInt(bloom_time_seconds) : null,
      is_experiment,
      experiment_name,
      experiment_variables,
      rating_sweetness: rating_sweetness ? parseInt(rating_sweetness) : null,
      rating_acidity: rating_acidity ? parseInt(rating_acidity) : null,
      rating_body: rating_body ? parseInt(rating_body) : null,
      rating_aftertaste: rating_aftertaste ? parseInt(rating_aftertaste) : null,
      notes
    };

    const { error: updateError } = await (supabase
      .from('brews')
      .update(updateData)
      .eq('id', event.params.id) as any);

    if (updateError) {
      console.error('Error updating brew:', updateError);
      return fail(500, {
        error: 'Failed to update brew. Please try again.'
      });
    }

    // Update experimental fields
    if (is_experiment) {
      const experimental_fields = formData.getAll('experimental_fields');

      // Delete existing experimental fields
      await supabase
        .from('experimental_fields')
        .delete()
        .eq('brew_id', event.params.id);

      // Insert new experimental fields
      if (experimental_fields.length > 0) {
        const experimentalFieldsData = experimental_fields.map(field => ({
          brew_id: event.params.id,
          field_name: field.toString()
        }));

        const { error: fieldsError } = await supabase
          .from('experimental_fields')
          .insert(experimentalFieldsData);

        if (fieldsError) {
          console.error('Error saving experimental fields:', fieldsError);
        }
      }
    } else {
      // If not an experiment anymore, delete all experimental fields
      await supabase
        .from('experimental_fields')
        .delete()
        .eq('brew_id', event.params.id);
    }

    throw redirect(303, `/brews/${event.params.id}`);
  },

  complete: async (event) => {
    const { role } = await getUserSession(event);
    const supabase = event.locals.supabase;

    // Only admins can complete brews
    if (role !== 'admin') {
      return fail(403, { error: 'Only admins can complete brews' });
    }

    const formData = await event.request.formData();

    // Parse all form fields (same as update action)
    const grind_setting = formData.get('grind_setting')?.toString().trim();
    const coffee_weight_grams = formData.get('coffee_weight_grams')?.toString();
    const water_weight_grams = formData.get('water_weight_grams')?.toString();
    const water_temp_fahrenheit = formData.get('water_temp_fahrenheit')?.toString();
    const blend_details = formData.get('blend_details')?.toString().trim() || null;
    const total_brew_time_seconds = formData.get('total_brew_time_seconds')?.toString();
    const bloom_time_seconds = formData.get('bloom_time_seconds')?.toString();
    const is_experiment = formData.get('is_experiment') === 'on';
    const experiment_name = formData.get('experiment_name')?.toString().trim() || null;
    const experiment_variables = formData.get('experiment_variables')?.toString().trim() || null;
    const rating_sweetness = formData.get('rating_sweetness')?.toString();
    const rating_acidity = formData.get('rating_acidity')?.toString();
    const rating_body = formData.get('rating_body')?.toString();
    const rating_aftertaste = formData.get('rating_aftertaste')?.toString();
    const notes = formData.get('notes')?.toString().trim() || null;

    // Validate required fields
    if (!grind_setting || !coffee_weight_grams || !water_weight_grams) {
      return fail(400, {
        error: 'Grind setting, coffee weight, and water weight are required'
      });
    }

    // Save changes and mark as complete
    const updateData: any = {
      grind_setting,
      coffee_weight_grams: parseFloat(coffee_weight_grams),
      water_weight_grams: parseFloat(water_weight_grams),
      water_temp_fahrenheit: water_temp_fahrenheit ? parseFloat(water_temp_fahrenheit) : null,
      blend_details,
      total_brew_time_seconds: total_brew_time_seconds ? parseInt(total_brew_time_seconds) : null,
      bloom_time_seconds: bloom_time_seconds ? parseInt(bloom_time_seconds) : null,
      is_experiment,
      experiment_name,
      experiment_variables,
      rating_sweetness: rating_sweetness ? parseInt(rating_sweetness) : null,
      rating_acidity: rating_acidity ? parseInt(rating_acidity) : null,
      rating_body: rating_body ? parseInt(rating_body) : null,
      rating_aftertaste: rating_aftertaste ? parseInt(rating_aftertaste) : null,
      notes,
      is_draft: false // Mark as complete
    };

    const { error: updateError } = await (supabase
      .from('brews')
      .update(updateData)
      .eq('id', event.params.id) as any);

    if (updateError) {
      console.error('Error completing brew:', updateError);
      return fail(500, {
        error: 'Failed to complete brew. Please try again.'
      });
    }

    // Update experimental fields
    if (is_experiment) {
      const experimental_fields = formData.getAll('experimental_fields');

      // Delete existing experimental fields
      await supabase
        .from('experimental_fields')
        .delete()
        .eq('brew_id', event.params.id);

      // Insert new experimental fields
      if (experimental_fields.length > 0) {
        const experimentalFieldsData = experimental_fields.map(field => ({
          brew_id: event.params.id,
          field_name: field.toString()
        }));

        const { error: fieldsError } = await supabase
          .from('experimental_fields')
          .insert(experimentalFieldsData);

        if (fieldsError) {
          console.error('Error saving experimental fields:', fieldsError);
        }
      }
    } else {
      // If not an experiment anymore, delete all experimental fields
      await supabase
        .from('experimental_fields')
        .delete()
        .eq('brew_id', event.params.id);
    }

    // Redirect to home
    throw redirect(303, '/');
  },

  markDraft: async (event) => {
    const { role } = await getUserSession(event);
    const supabase = event.locals.supabase;

    // Only admins can mark brews as draft
    if (role !== 'admin') {
      return fail(403, { error: 'Only admins can mark brews as draft' });
    }

    const formData = await event.request.formData();

    // Parse all form fields (same as update action)
    const grind_setting = formData.get('grind_setting')?.toString().trim();
    const coffee_weight_grams = formData.get('coffee_weight_grams')?.toString();
    const water_weight_grams = formData.get('water_weight_grams')?.toString();
    const water_temp_fahrenheit = formData.get('water_temp_fahrenheit')?.toString();
    const blend_details = formData.get('blend_details')?.toString().trim() || null;
    const total_brew_time_seconds = formData.get('total_brew_time_seconds')?.toString();
    const bloom_time_seconds = formData.get('bloom_time_seconds')?.toString();
    const is_experiment = formData.get('is_experiment') === 'on';
    const experiment_name = formData.get('experiment_name')?.toString().trim() || null;
    const experiment_variables = formData.get('experiment_variables')?.toString().trim() || null;
    const rating_sweetness = formData.get('rating_sweetness')?.toString();
    const rating_acidity = formData.get('rating_acidity')?.toString();
    const rating_body = formData.get('rating_body')?.toString();
    const rating_aftertaste = formData.get('rating_aftertaste')?.toString();
    const notes = formData.get('notes')?.toString().trim() || null;

    // Validate required fields
    if (!grind_setting || !coffee_weight_grams || !water_weight_grams) {
      return fail(400, {
        error: 'Grind setting, coffee weight, and water weight are required'
      });
    }

    // Save changes and mark as draft
    const updateData: any = {
      grind_setting,
      coffee_weight_grams: parseFloat(coffee_weight_grams),
      water_weight_grams: parseFloat(water_weight_grams),
      water_temp_fahrenheit: water_temp_fahrenheit ? parseFloat(water_temp_fahrenheit) : null,
      blend_details,
      total_brew_time_seconds: total_brew_time_seconds ? parseInt(total_brew_time_seconds) : null,
      bloom_time_seconds: bloom_time_seconds ? parseInt(bloom_time_seconds) : null,
      is_experiment,
      experiment_name,
      experiment_variables,
      rating_sweetness: rating_sweetness ? parseInt(rating_sweetness) : null,
      rating_acidity: rating_acidity ? parseInt(rating_acidity) : null,
      rating_body: rating_body ? parseInt(rating_body) : null,
      rating_aftertaste: rating_aftertaste ? parseInt(rating_aftertaste) : null,
      notes,
      is_draft: true // Mark as draft
    };

    const { error: updateError } = await (supabase
      .from('brews')
      .update(updateData)
      .eq('id', event.params.id) as any);

    if (updateError) {
      console.error('Error marking as draft:', updateError);
      return fail(500, {
        error: 'Failed to mark as draft. Please try again.'
      });
    }

    // Update experimental fields
    if (is_experiment) {
      const experimental_fields = formData.getAll('experimental_fields');

      // Delete existing experimental fields
      await supabase
        .from('experimental_fields')
        .delete()
        .eq('brew_id', event.params.id);

      // Insert new experimental fields
      if (experimental_fields.length > 0) {
        const experimentalFieldsData = experimental_fields.map(field => ({
          brew_id: event.params.id,
          field_name: field.toString()
        }));

        const { error: fieldsError } = await supabase
          .from('experimental_fields')
          .insert(experimentalFieldsData);

        if (fieldsError) {
          console.error('Error saving experimental fields:', fieldsError);
        }
      }
    } else {
      // If not an experiment anymore, delete all experimental fields
      await supabase
        .from('experimental_fields')
        .delete()
        .eq('brew_id', event.params.id);
    }

    throw redirect(303, `/brews/${event.params.id}`);
  },

  saveAsTemplate: async (event) => {
    const { role } = await getUserSession(event);
    const supabase = event.locals.supabase;
    const userId = event.locals.session?.user?.id;

    // Only admins can save templates
    if (role !== 'admin') {
      return fail(403, { error: 'Only admins can save templates' });
    }

    const formData = await event.request.formData();
    const templateName = formData.get('template_name')?.toString().trim();

    if (!templateName) {
      return fail(400, { error: 'Template name is required' });
    }

    // Get the brew to copy parameters from
    const { data: brew } = await supabase
      .from('brews')
      .select('*')
      .eq('id', event.params.id)
      .single();

    if (!brew) {
      return fail(404, { error: 'Brew not found' });
    }

    // Create template from brew parameters
    const { error: insertError } = await (supabase
      .from('templates')
      .insert({
        name: templateName,
        bean_id: brew.bean_id,
        grind_setting: brew.grind_setting,
        coffee_weight_grams: brew.coffee_weight_grams,
        water_weight_grams: brew.water_weight_grams,
        water_temp_fahrenheit: brew.water_temp_fahrenheit,
        bloom_time_seconds: brew.bloom_time_seconds,
        notes: brew.notes,
        user_id: userId
      }) as any);

    if (insertError) {
      console.error('Error creating template:', insertError);
      return fail(500, { error: 'Failed to create template. Please try again.' });
    }

    return { success: true, templateCreated: true };
  },

  uploadImage: async (event) => {
    const { role } = await getUserSession(event);
    const supabase = event.locals.supabase;
    const userId = event.locals.session?.user?.id;

    // Only admins can upload images
    if (role !== 'admin') {
      return fail(403, { error: 'Only admins can upload images' });
    }

    const formData = await event.request.formData();
    const imageFile = formData.get('image') as File;
    const imageType = formData.get('image_type')?.toString() as 'brew_photo' | 'grind_photo';

    console.log('Upload request:', {
      hasFile: !!imageFile,
      fileSize: imageFile?.size,
      imageType,
      brewId: event.params.id
    });

    if (!imageFile || imageFile.size === 0) {
      return fail(400, { error: 'Please select an image' });
    }

    // Validate file size (5MB max after compression)
    if (imageFile.size > 5 * 1024 * 1024) {
      return fail(400, { error: 'Image must be smaller than 5MB (compression should handle this automatically)' });
    }

    // Generate unique filename
    const fileExt = imageFile.name.split('.').pop();
    const fileName = `${event.params.id}/${Date.now()}.${fileExt}`;

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError} = await supabase.storage
      .from('brew_images')
      .upload(fileName, imageFile, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      console.error('Error uploading image:', uploadError);
      return fail(500, { error: 'Failed to upload image. Please try again.' });
    }

    // Get public URL
    const {
      data: { publicUrl }
    } = supabase.storage.from('brew_images').getPublicUrl(fileName);

    // Save image record to database
    const { error: insertError } = await (supabase
      .from('brew_images')
      .insert({
        brew_id: event.params.id,
        image_url: publicUrl,
        image_type: imageType,
        user_id: userId
      }) as any);

    if (insertError) {
      console.error('Error saving image record:', insertError);
      // Try to delete uploaded file
      await supabase.storage.from('brew_images').remove([fileName]);
      return fail(500, { error: 'Failed to save image. Please try again.' });
    }

    return { success: true, imageUploaded: true };
  },

  deleteImage: async (event) => {
    const { role } = await getUserSession(event);
    const supabase = event.locals.supabase;

    // Only admins can delete images
    if (role !== 'admin') {
      return fail(403, { error: 'Only admins can delete images' });
    }

    const formData = await event.request.formData();
    const imageId = formData.get('image_id')?.toString();

    if (!imageId) {
      return fail(400, { error: 'Image ID required' });
    }

    // Get image record to find the file path
    const { data: image } = await supabase
      .from('brew_images')
      .select('image_url')
      .eq('id', imageId)
      .single();

    if (image) {
      // Extract filename from URL
      const urlParts = image.image_url.split('/');
      const fileName = urlParts.slice(-2).join('/'); // Get last two parts (brew_id/filename)

      // Delete from storage
      await supabase.storage.from('brew_images').remove([fileName]);
    }

    // Delete from database
    const { error: deleteError } = await (supabase
      .from('brew_images')
      .delete()
      .eq('id', imageId) as any);

    if (deleteError) {
      console.error('Error deleting image:', deleteError);
      return fail(500, { error: 'Failed to delete image. Please try again.' });
    }

    return { success: true, imageDeleted: true };
  }
};
