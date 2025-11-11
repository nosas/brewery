<script lang="ts">
  import { enhance } from '$app/forms';
  import type { ActionData, PageData } from './$types';

  let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<svelte:head>
  <title>Create Template - Brewery</title>
</svelte:head>

<div class="container mx-auto px-4 py-6 max-w-2xl">
  <div class="mb-6">
    <a href="/templates" class="text-blue-600 hover:text-blue-800 text-sm font-medium">
      ← Back to Templates
    </a>
  </div>

  <h1 class="text-2xl font-bold text-gray-900 mb-6">Create Brew Template</h1>

  {#if form?.error}
    <div class="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-6">
      {form.error}
    </div>
  {/if}

  <form method="POST" use:enhance class="space-y-6">
    <!-- Name (Required) -->
    <div>
      <label for="name" class="block text-sm font-medium text-gray-700 mb-1">
        Template Name <span class="text-red-500">*</span>
      </label>
      <input
        type="text"
        id="name"
        name="name"
        required
        value={form?.name || ''}
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        placeholder="e.g., Morning V60, Light Roast Standard"
      />
    </div>

    <!-- Bean Selection (Optional) -->
    <div>
      <label for="bean_id" class="block text-sm font-medium text-gray-700 mb-1">
        Default Bean (Optional)
      </label>
      <select
        id="bean_id"
        name="bean_id"
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      >
        <option value="">No default bean</option>
        {#each data.beans as bean}
          <option value={bean.id} selected={form?.bean_id === bean.id}>{bean.name}</option>
        {/each}
      </select>
      <p class="mt-1 text-sm text-gray-500">
        Select a bean to pre-fill when using this template
      </p>
    </div>

    <!-- Grind Setting -->
    <div>
      <label for="grind_setting" class="block text-sm font-medium text-gray-700 mb-1">
        Grind Setting
      </label>
      <input
        type="text"
        id="grind_setting"
        name="grind_setting"
        value={form?.grind_setting || ''}
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        placeholder="e.g., 15, medium-fine"
      />
    </div>

    <!-- Coffee Weight -->
    <div>
      <label for="coffee_weight_grams" class="block text-sm font-medium text-gray-700 mb-1">
        Coffee Weight (grams)
      </label>
      <input
        type="number"
        id="coffee_weight_grams"
        name="coffee_weight_grams"
        step="0.1"
        min="0"
        value={form?.coffee_weight_grams || ''}
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        placeholder="e.g., 20.0"
      />
    </div>

    <!-- Water Weight -->
    <div>
      <label for="water_weight_grams" class="block text-sm font-medium text-gray-700 mb-1">
        Water Weight (grams)
      </label>
      <input
        type="number"
        id="water_weight_grams"
        name="water_weight_grams"
        step="0.1"
        min="0"
        value={form?.water_weight_grams || ''}
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        placeholder="e.g., 320.0"
      />
    </div>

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
        value={form?.water_temp_fahrenheit || ''}
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        placeholder="e.g., 200.0"
      />
      <p class="mt-1 text-sm text-gray-500">
        Typical range: 185-205°F for pourover
      </p>
    </div>

    <!-- Bloom Time -->
    <div>
      <label for="bloom_time_seconds" class="block text-sm font-medium text-gray-700 mb-1">
        Bloom Time (seconds)
      </label>
      <input
        type="number"
        id="bloom_time_seconds"
        name="bloom_time_seconds"
        min="0"
        value={form?.bloom_time_seconds || ''}
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        placeholder="e.g., 30"
      />
    </div>

    <!-- Notes -->
    <div>
      <label for="notes" class="block text-sm font-medium text-gray-700 mb-1"> Notes </label>
      <textarea
        id="notes"
        name="notes"
        rows="3"
        value={form?.notes || ''}
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        placeholder="Brewing instructions, tips, etc."
      ></textarea>
    </div>

    <!-- Submit Button -->
    <div class="flex gap-3 pt-4">
      <button
        type="submit"
        class="flex-1 btn-touch bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
      >
        Create Template
      </button>
      <a
        href="/templates"
        class="flex-1 btn-touch bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors text-center flex items-center justify-center"
      >
        Cancel
      </a>
    </div>
  </form>
</div>
