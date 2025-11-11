<script lang="ts">
  import { enhance } from '$app/forms';
  import type { ActionData, PageData } from './$types';

  let { data, form }: { data: PageData; form: ActionData } = $props();

  // Form state
  let selectedTemplateId = $state('');
  let beanId = $state(form?.bean_id || '');
  let grindSetting = $state(form?.grind_setting || '');
  let coffeeWeight = $state(form?.coffee_weight_grams || '');
  let waterWeight = $state(form?.water_weight_grams || '');
  let waterTemp = $state(form?.water_temp_fahrenheit || '');
  let totalTime = $state(form?.total_brew_time_seconds || '');
  let bloomTime = $state(form?.bloom_time_seconds || '');
  let isExperiment = $state(false);
  let experimentName = $state('');
  let experimentVariables = $state('');

  // Track which fields are experimental
  let experimentalFields = $state<Set<string>>(new Set());

  // Handle template selection - pre-fill form fields
  function handleTemplateChange(event: Event) {
    const templateId = (event.target as HTMLSelectElement).value;
    selectedTemplateId = templateId;

    if (templateId) {
      const template = data.templates.find((t: any) => t.id === templateId);
      if (template) {
        // Pre-fill form with template values
        if (template.bean_id) beanId = template.bean_id;
        if (template.grind_setting) grindSetting = template.grind_setting;
        if (template.coffee_weight_grams) coffeeWeight = template.coffee_weight_grams.toString();
        if (template.water_weight_grams) waterWeight = template.water_weight_grams.toString();
        if (template.water_temp_fahrenheit) waterTemp = template.water_temp_fahrenheit.toString();
        if (template.bloom_time_seconds) bloomTime = template.bloom_time_seconds.toString();
      }
    }
  }
</script>

<svelte:head>
  <title>New Brew - Brewery</title>
</svelte:head>

<div class="container mx-auto px-4 py-6 max-w-2xl">
  <div class="mb-6">
    <a href="/" class="text-blue-600 hover:text-blue-800 text-sm font-medium"> ← Back to Home </a>
  </div>

  <h1 class="text-2xl font-bold text-gray-900 mb-2">Log New Brew</h1>
  <p class="text-sm text-gray-600 mb-6">
    Quick log your brew parameters. You can add ratings and notes later.
  </p>

  {#if form?.error}
    <div class="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-6">
      {form.error}
    </div>
  {/if}

  <form method="POST" use:enhance class="space-y-6">
    <!-- Template Selector (Pre-fill helper) -->
    <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
      <label for="template_helper" class="block text-sm font-medium text-blue-900 mb-2">
        Use Template (Optional)
      </label>
      <select
        id="template_helper"
        onchange={handleTemplateChange}
        class="w-full px-3 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
      >
        <option value="">Start from scratch</option>
        {#each data.templates as template}
          <option value={template.id}>{template.name}</option>
        {/each}
      </select>
      <p class="mt-2 text-xs text-blue-700">
        Select a template to pre-fill brew parameters
      </p>
    </div>

    <!-- Hidden field to save template association -->
    <input type="hidden" name="template_id" value={selectedTemplateId} />

    <!-- Bean Selection (Required) -->
    <div>
      <label for="bean_id" class="block text-sm font-medium text-gray-700 mb-1">
        Coffee Bean <span class="text-red-500">*</span>
      </label>
      <select
        id="bean_id"
        name="bean_id"
        required
        bind:value={beanId}
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      >
        <option value="">Select a bean</option>
        {#each data.beans as bean}
          <option value={bean.id}>{bean.name}</option>
        {/each}
      </select>
    </div>

    <!-- Grind Setting (Required) -->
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
        placeholder="e.g., 15, medium-fine"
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
          placeholder="20.0"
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
          placeholder="320.0"
        />
      </div>
    </div>

    <!-- Water Temperature (Optional) -->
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

    <!-- Blend Details (Optional - for experimental blends) -->
    <div class="bg-amber-50 border border-amber-200 rounded-lg p-4">
      <label for="blend_details" class="block text-sm font-medium text-amber-900 mb-1">
        Blend Details (Optional)
      </label>
      <input
        type="text"
        id="blend_details"
        name="blend_details"
        class="w-full px-3 py-2 border border-amber-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-white"
        placeholder="e.g., 10g Ethiopia Yirgacheffe + 8g Colombia Supremo"
      />
      <p class="mt-1 text-xs text-amber-700">
        For experimental blends, specify the exact beans and weights. For regular blends, create a bean with blend composition instead.
      </p>
    </div>

    <!-- Optional Times -->
    <div class="grid grid-cols-2 gap-4">
      <div>
        <label for="total_brew_time_seconds" class="block text-sm font-medium text-gray-700 mb-1">
          Total Time (seconds)
        </label>
        <input
          type="number"
          id="total_brew_time_seconds"
          name="total_brew_time_seconds"
          min="0"
          bind:value={totalTime}
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="180"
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
          placeholder="30"
        />
      </div>
    </div>

    <!-- Experiment Tracking (Optional) -->
    <div class="bg-purple-50 border border-purple-200 rounded-lg p-4">
      <label class="flex items-center gap-2 mb-3">
        <input
          type="checkbox"
          bind:checked={isExperiment}
          class="w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
        />
        <span class="text-sm font-medium text-purple-900">
          Mark as Experiment
        </span>
      </label>

      {#if isExperiment}
        <div class="space-y-3">
          <div>
            <label for="experiment_name" class="block text-sm font-medium text-purple-900 mb-1">
              Experiment Name
            </label>
            <input
              type="text"
              id="experiment_name"
              name="experiment_name"
              bind:value={experimentName}
              class="w-full px-3 py-2 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white"
              placeholder="e.g., Grind Size Test, Temperature Experiment"
            />
          </div>
          <div>
            <label for="experiment_variables" class="block text-sm font-medium text-purple-900 mb-1">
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
      {:else}
        <p class="text-xs text-purple-700">
          Use experiments to systematically test brewing variables
        </p>
      {/if}

      <!-- Hidden fields when not experiment -->
      <input type="hidden" name="is_experiment" value={isExperiment ? 'true' : 'false'} />
    </div>

    <!-- Submit Button -->
    <div class="flex gap-3 pt-4">
      <button
        type="submit"
        class="flex-1 btn-touch bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
      >
        Save as Draft
      </button>
      <a
        href="/"
        class="flex-1 btn-touch bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors text-center flex items-center justify-center"
      >
        Cancel
      </a>
    </div>

    <p class="text-sm text-gray-500 text-center">
      Saved as draft. Add ratings and notes later to complete.
    </p>
  </form>
</div>
