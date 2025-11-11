<script lang="ts">
  import { enhance } from "$app/forms";
  import RatingSlider from "$lib/components/RatingSlider.svelte";
  import ImageUpload from "$lib/components/ImageUpload.svelte";
  import {
    formatDateTime,
    formatTime,
    calculateBrewRatio,
    calculateAverageRating,
    getRoastLevelColor,
  } from "$lib/utils";
  import type { PageData, ActionData } from "./$types";

  let { data, form }: { data: PageData; form: ActionData } = $props();
  const { brew } = data;

  // Check if user is admin
  const isAdmin = $derived(data.role === "admin");

  // Save as template modal state
  let showTemplateModal = $state(false);
  let templateName = $state("");

  // Form state for editing
  let grindSetting = $state(brew.grind_setting);
  let coffeeWeight = $state(brew.coffee_weight_grams.toString());
  let waterWeight = $state(brew.water_weight_grams.toString());
  let waterTemp = $state(brew.water_temp_fahrenheit?.toString() || "");
  let blendDetails = $state(brew.blend_details || "");
  let totalTime = $state(brew.total_brew_time_seconds?.toString() || "");
  let bloomTime = $state(brew.bloom_time_seconds?.toString() || "");
  let isExperiment = $state(brew.is_experiment);
  let experimentName = $state(brew.experiment_name || "");
  let experimentVariables = $state(brew.experiment_variables || "");

  // Initialize experimental fields from existing data
  let experimentalFields = $state<Set<string>>(
    new Set((brew.experimental_fields || []).map((ef: any) => ef.field_name))
  );

  let ratingSweetness = $state(brew.rating_sweetness);
  let ratingAcidity = $state(brew.rating_acidity);
  let ratingBody = $state(brew.rating_body);
  let ratingAftertaste = $state(brew.rating_aftertaste);
  let notes = $state(brew.notes || "");

  // Calculate average for display
  const avgRating = $derived(
    calculateAverageRating({
      ...brew,
      rating_sweetness: ratingSweetness,
      rating_acidity: ratingAcidity,
      rating_body: ratingBody,
      rating_aftertaste: ratingAftertaste,
    } as any)
  );
</script>

<svelte:head>
  <title>Brew Details - Brewery</title>
</svelte:head>

<div class="container mx-auto px-4 py-6 max-w-3xl">
  <div class="mb-6">
    <a href="/" class="text-blue-600 hover:text-blue-800 text-sm font-medium"> ← Back to Home </a>
  </div>

  <!-- Header -->
  <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
    <div class="flex items-start justify-between mb-4">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">{brew.beans?.name || "Unknown Bean"}</h1>
        <p class="text-sm text-gray-600">{formatDateTime(brew.brew_date)}</p>
      </div>
      <div class="flex flex-col items-end gap-2">
        {#if brew.is_draft}
          <span
            class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800"
          >
            Draft
          </span>
        {:else if avgRating !== null}
          <span
            class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800"
          >
            {avgRating.toFixed(1)} / 5
          </span>
        {/if}
        {#if brew.is_experiment}
          <span
            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800"
          >
            Experiment
          </span>
        {/if}
      </div>
    </div>

    <!-- Bean Info -->
    {#if brew.beans}
      <div class="flex items-center gap-2 mb-4">
        {#if brew.beans.origin}
          <span class="text-sm text-gray-600">{brew.beans.origin}</span>
        {/if}
        {#if brew.beans.roast_level}
          <span
            class="text-xs px-2 py-0.5 rounded-full {getRoastLevelColor(brew.beans.roast_level)}"
          >
            {brew.beans.roast_level}
          </span>
        {/if}
      </div>
    {/if}

    {#if brew.templates}
      <p class="text-sm text-gray-600">
        Template: <span class="font-medium">{brew.templates.name}</span>
      </p>
    {/if}

    {#if brew.blend_details}
      <div class="mt-3 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg">
        <p class="text-xs font-medium text-amber-900 mb-1">Experimental Blend:</p>
        <p class="text-sm text-amber-800">{brew.blend_details}</p>
      </div>
    {/if}

    {#if brew.is_experiment}
      <div class="mt-3 px-3 py-2 bg-purple-50 border border-purple-200 rounded-lg">
        <p class="text-xs font-medium text-purple-900 mb-1">Experiment:</p>
        <p class="text-sm font-semibold text-purple-900">{brew.experiment_name}</p>
        {#if brew.experiment_variables}
          <p class="text-xs text-purple-700 mt-1">{brew.experiment_variables}</p>
        {/if}
      </div>
    {/if}
  </div>

  {#if form?.error}
    <div class="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-6">
      {form.error}
    </div>
  {/if}

  {#if form?.success}
    <div class="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg mb-6">
      Brew updated successfully!
    </div>
  {/if}

  <!-- Edit Form -->
  <form method="POST" action="?/update" use:enhance class="space-y-6">
    <!-- Brew Parameters Section -->
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 class="text-lg font-semibold text-gray-900 mb-4">Brew Parameters</h2>

      <div class="space-y-4">
        <!-- Grind Setting -->
        <div>
          <label for="grind_setting" class="block text-sm font-medium text-gray-700 mb-1">
            Grind Setting <span class="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="grind_setting"
            name="grind_setting"
            required
            bind:value={grindSetting}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <!-- Coffee and Water Weights -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label for="coffee_weight_grams" class="block text-sm font-medium text-gray-700 mb-1">
              Coffee (g) <span class="text-red-500">*</span>
            </label>
            <input
              type="number"
              id="coffee_weight_grams"
              name="coffee_weight_grams"
              step="0.1"
              min="0"
              required
              bind:value={coffeeWeight}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label for="water_weight_grams" class="block text-sm font-medium text-gray-700 mb-1">
              Water (g) <span class="text-red-500">*</span>
            </label>
            <input
              type="number"
              id="water_weight_grams"
              name="water_weight_grams"
              step="0.1"
              min="0"
              required
              bind:value={waterWeight}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        <!-- Brew Ratio Display -->
        {#if coffeeWeight && waterWeight}
          <p class="text-sm text-gray-600">
            Brew Ratio: <span class="font-medium"
              >{calculateBrewRatio(parseFloat(coffeeWeight), parseFloat(waterWeight))}</span
            >
          </p>
        {/if}

        <!-- Water Temperature -->
        <div>
          <label for="water_temp_fahrenheit" class="block text-sm font-medium text-gray-700 mb-1">
            Water Temperature (°F)
          </label>
          <input
            type="number"
            id="water_temp_fahrenheit"
            name="water_temp_fahrenheit"
            step="0.1"
            min="140"
            max="212"
            bind:value={waterTemp}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="200.0"
          />
          <p class="mt-1 text-xs text-gray-500">
            Typical range: 185-205°F for pourover
          </p>
        </div>

        <!-- Blend Details (for experimental blends) -->
        <div class="bg-amber-50 border border-amber-200 rounded-lg p-3">
          <label for="blend_details" class="block text-sm font-medium text-amber-900 mb-1">
            Blend Details (Optional)
          </label>
          <input
            type="text"
            id="blend_details"
            name="blend_details"
            bind:value={blendDetails}
            class="w-full px-3 py-2 border border-amber-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-white"
            placeholder="e.g., 10g Ethiopia + 8g Colombia"
          />
          <p class="mt-1 text-xs text-amber-700">
            Specify exact bean weights for experimental blends
          </p>
        </div>

        <!-- Times -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label
              for="total_brew_time_seconds"
              class="block text-sm font-medium text-gray-700 mb-1"
            >
              Total Time (seconds)
            </label>
            <input
              type="number"
              id="total_brew_time_seconds"
              name="total_brew_time_seconds"
              min="0"
              bind:value={totalTime}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label for="bloom_time_seconds" class="block text-sm font-medium text-gray-700 mb-1">
              Bloom Time (seconds)
            </label>
            <input
              type="number"
              id="bloom_time_seconds"
              name="bloom_time_seconds"
              min="0"
              bind:value={bloomTime}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        <!-- Experiment Tracking -->
        <div class="bg-purple-50 border border-purple-200 rounded-lg p-4 mt-4">
          <label class="flex items-center gap-2 mb-3">
            <input
              type="checkbox"
              name="is_experiment"
              bind:checked={isExperiment}
              class="w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
            />
            <span class="text-sm font-medium text-purple-900"> Mark as Experiment </span>
          </label>

          {#if isExperiment}
            <div class="space-y-3">
              <div>
                <label
                  for="experiment_name"
                  class="block text-sm font-medium text-purple-900 mb-1"
                >
                  Experiment Name
                </label>
                <input
                  type="text"
                  id="experiment_name"
                  name="experiment_name"
                  bind:value={experimentName}
                  class="w-full px-3 py-2 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white"
                  placeholder="e.g., Grind Size Test"
                />
              </div>
              <div>
                <label
                  for="experiment_variables"
                  class="block text-sm font-medium text-purple-900 mb-1"
                >
                  Variables Being Tested
                </label>
                <input
                  type="text"
                  id="experiment_variables"
                  name="experiment_variables"
                  bind:value={experimentVariables}
                  class="w-full px-3 py-2 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white"
                  placeholder="e.g., Testing grind settings 13, 15, 17"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-purple-900 mb-2">
                  Select Experimental Fields
                </label>
                <p class="text-xs text-purple-700 mb-2">
                  Check which parameters you're experimenting with. This helps group and compare related brews.
                </p>
                <div class="space-y-2">
                  <label class="flex items-center gap-2">
                    <input
                      type="checkbox"
                      name="experimental_fields"
                      value="grind_setting"
                      checked={experimentalFields.has('grind_setting')}
                      onchange={() => {
                        const newSet = new Set(experimentalFields);
                        if (newSet.has('grind_setting')) {
                          newSet.delete('grind_setting');
                        } else {
                          newSet.add('grind_setting');
                        }
                        experimentalFields = newSet;
                      }}
                      class="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                    />
                    <span class="text-sm text-purple-900">Grind Setting</span>
                  </label>
                  <label class="flex items-center gap-2">
                    <input
                      type="checkbox"
                      name="experimental_fields"
                      value="coffee_weight_grams"
                      checked={experimentalFields.has('coffee_weight_grams')}
                      onchange={() => {
                        const newSet = new Set(experimentalFields);
                        if (newSet.has('coffee_weight_grams')) {
                          newSet.delete('coffee_weight_grams');
                        } else {
                          newSet.add('coffee_weight_grams');
                        }
                        experimentalFields = newSet;
                      }}
                      class="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                    />
                    <span class="text-sm text-purple-900">Coffee Weight</span>
                  </label>
                  <label class="flex items-center gap-2">
                    <input
                      type="checkbox"
                      name="experimental_fields"
                      value="water_weight_grams"
                      checked={experimentalFields.has('water_weight_grams')}
                      onchange={() => {
                        const newSet = new Set(experimentalFields);
                        if (newSet.has('water_weight_grams')) {
                          newSet.delete('water_weight_grams');
                        } else {
                          newSet.add('water_weight_grams');
                        }
                        experimentalFields = newSet;
                      }}
                      class="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                    />
                    <span class="text-sm text-purple-900">Water Weight</span>
                  </label>
                  <label class="flex items-center gap-2">
                    <input
                      type="checkbox"
                      name="experimental_fields"
                      value="water_temp_fahrenheit"
                      checked={experimentalFields.has('water_temp_fahrenheit')}
                      onchange={() => {
                        const newSet = new Set(experimentalFields);
                        if (newSet.has('water_temp_fahrenheit')) {
                          newSet.delete('water_temp_fahrenheit');
                        } else {
                          newSet.add('water_temp_fahrenheit');
                        }
                        experimentalFields = newSet;
                      }}
                      class="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                    />
                    <span class="text-sm text-purple-900">Water Temperature</span>
                  </label>
                  <label class="flex items-center gap-2">
                    <input
                      type="checkbox"
                      name="experimental_fields"
                      value="bloom_time_seconds"
                      checked={experimentalFields.has('bloom_time_seconds')}
                      onchange={() => {
                        const newSet = new Set(experimentalFields);
                        if (newSet.has('bloom_time_seconds')) {
                          newSet.delete('bloom_time_seconds');
                        } else {
                          newSet.add('bloom_time_seconds');
                        }
                        experimentalFields = newSet;
                      }}
                      class="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                    />
                    <span class="text-sm text-purple-900">Bloom Time</span>
                  </label>
                  <label class="flex items-center gap-2">
                    <input
                      type="checkbox"
                      name="experimental_fields"
                      value="total_brew_time_seconds"
                      checked={experimentalFields.has('total_brew_time_seconds')}
                      onchange={() => {
                        const newSet = new Set(experimentalFields);
                        if (newSet.has('total_brew_time_seconds')) {
                          newSet.delete('total_brew_time_seconds');
                        } else {
                          newSet.add('total_brew_time_seconds');
                        }
                        experimentalFields = newSet;
                      }}
                      class="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                    />
                    <span class="text-sm text-purple-900">Total Brew Time</span>
                  </label>
                </div>
              </div>
            </div>
          {/if}
        </div>
      </div>
    </div>

    <!-- Ratings Section -->
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 class="text-lg font-semibold text-gray-900 mb-4">Taste Ratings</h2>

      <div class="space-y-4">
        <RatingSlider label="Sweetness" name="rating_sweetness" bind:value={ratingSweetness} />
        <RatingSlider label="Acidity" name="rating_acidity" bind:value={ratingAcidity} />
        <RatingSlider label="Body" name="rating_body" bind:value={ratingBody} />
        <RatingSlider label="Aftertaste" name="rating_aftertaste" bind:value={ratingAftertaste} />
      </div>

      {#if avgRating !== null}
        <div class="mt-4 pt-4 border-t border-gray-200">
          <p class="text-sm text-gray-600">
            Average Rating: <span class="text-lg font-bold text-gray-900"
              >{avgRating.toFixed(1)} / 5</span
            >
          </p>
        </div>
      {/if}
    </div>

    <!-- Notes Section -->
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 class="text-lg font-semibold text-gray-900 mb-4">Tasting Notes</h2>
      <textarea
        id="notes"
        name="notes"
        rows="4"
        bind:value={notes}
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        placeholder="How did it taste? Any observations or adjustments for next time?"
      ></textarea>
    </div>

    <!-- Actions -->
    <div class="flex flex-col gap-3">
      <button
        type="submit"
        class="w-full btn-touch bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
      >
        Save Changes
      </button>

      {#if brew.is_draft}
        <button
          type="submit"
          formaction="?/complete"
          class="w-full btn-touch bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
        >
          Mark as Complete
        </button>
      {:else}
        <button
          type="submit"
          formaction="?/markDraft"
          class="w-full btn-touch bg-yellow-600 text-white rounded-lg font-medium hover:bg-yellow-700 transition-colors"
        >
          Mark as Draft
        </button>
      {/if}

      <a
        href="/"
        class="btn-touch bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors text-center flex items-center justify-center"
      >
        Cancel
      </a>
    </div>
  </form>

  <!-- Images Section -->
  <div class="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <h2 class="text-lg font-semibold text-gray-900 mb-4">Photos</h2>
    {#if isAdmin}
      <ImageUpload brewId={brew.id} images={data.images} />
    {:else if data.images.length > 0}
      <!-- Guests can only view existing images -->
      <div class="grid grid-cols-2 gap-4">
        {#each data.images as image}
          <div class="relative">
            <img
              src={image.image_url}
              alt={image.image_type}
              class="w-full h-48 object-cover rounded-lg border border-gray-200"
            />
            <div class="absolute top-2 right-2">
              <span
                class="px-2 py-1 text-xs font-medium rounded bg-black bg-opacity-60 text-white"
              >
                {image.image_type === "brew_photo" ? "Brew" : "Grind"}
              </span>
            </div>
          </div>
        {/each}
      </div>
    {:else}
      <p class="text-sm text-gray-500 text-center py-4">No photos uploaded yet</p>
    {/if}
  </div>

  <!-- Save as Template Button -->
  <div class="mt-4">
    <button
      type="button"
      onclick={() => {
        templateName = `${brew.beans?.name || "Brew"} - ${new Date().toLocaleDateString()}`;
        showTemplateModal = true;
      }}
      class="w-full btn-touch bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
    >
      Save as Template
    </button>
  </div>

  <!-- Metadata -->
  <div class="mt-6 text-center">
    <p class="text-xs text-gray-500">
      Created {formatDateTime(brew.created_at)}
      {#if brew.updated_at !== brew.created_at}
        • Updated {formatDateTime(brew.updated_at)}
      {/if}
    </p>
  </div>

  <!-- Save as Template Modal -->
  {#if showTemplateModal}
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-2">Save as Template</h3>
        <p class="text-sm text-gray-600 mb-4">
          Create a reusable template from this brew's parameters.
        </p>

        {#if form?.templateCreated}
          <div
            class="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg mb-4"
          >
            Template created successfully!
          </div>
        {/if}

        <form method="POST" action="?/saveAsTemplate" use:enhance>
          <div class="mb-4">
            <label for="template_name" class="block text-sm font-medium text-gray-700 mb-2">
              Template Name
            </label>
            <input
              type="text"
              id="template_name"
              name="template_name"
              required
              bind:value={templateName}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., Ethiopia Morning V60"
            />
          </div>

          <div class="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-4">
            <p class="text-xs font-medium text-gray-700 mb-2">Template will include:</p>
            <ul class="text-xs text-gray-600 space-y-1">
              <li>• Bean: {brew.beans?.name}</li>
              <li>• Grind: {brew.grind_setting}</li>
              <li>• Coffee: {brew.coffee_weight_grams}g</li>
              <li>• Water: {brew.water_weight_grams}g</li>
              {#if brew.bloom_time_seconds}
                <li>• Bloom Time: {brew.bloom_time_seconds}s</li>
              {/if}
            </ul>
          </div>

          <div class="flex gap-3">
            <button
              type="submit"
              class="flex-1 btn-touch bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
            >
              Create Template
            </button>
            <button
              type="button"
              onclick={() => (showTemplateModal = false)}
              class="flex-1 btn-touch bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  {/if}
</div>
