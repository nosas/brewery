<script lang="ts">
  import { enhance } from "$app/forms";
  import BrewParametersForm from "$lib/components/BrewParametersForm.svelte";
  import ExperimentTrackingSection from "$lib/components/ExperimentTrackingSection.svelte";
  import type { ActionData, PageData } from "./$types";

  let { data, form }: { data: PageData; form: ActionData } = $props();

  // Form state
  let selectedTemplateId = $state("");
  let beanId = $state(form?.bean_id || "");
  let grindSetting = $state(form?.grind_setting || "");
  let coffeeWeight = $state(form?.coffee_weight_grams || "");
  let waterWeight = $state(form?.water_weight_grams || "");
  let waterTemp = $state(form?.water_temp_fahrenheit || "");
  let blendDetails = $state("");
  let totalTime = $state(form?.total_brew_time_seconds || "");
  let bloomTime = $state(form?.bloom_time_seconds || "");
  let isExperiment = $state(false);
  let experimentName = $state("");
  let experimentVariables = $state("");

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
      <p class="mt-2 text-xs text-blue-700">Select a template to pre-fill brew parameters</p>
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

    <BrewParametersForm
      bind:grindSetting
      bind:coffeeWeight
      bind:waterWeight
      bind:waterTemp
      bind:blendDetails
      bind:totalTime
      bind:bloomTime
    />

    <!-- Experiment Tracking (Optional) -->
    <ExperimentTrackingSection
      bind:isExperiment
      bind:experimentName
      bind:experimentVariables
      bind:experimentalFields
    />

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
