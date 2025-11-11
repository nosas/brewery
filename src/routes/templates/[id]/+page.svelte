<script lang="ts">
  import { enhance } from '$app/forms';
  import { invalidateAll } from '$app/navigation';
  import { formatDate, formatTime, calculateBrewRatio } from '$lib/utils';
  import type { PageData, ActionData } from './$types';

  let { data, form }: { data: PageData; form: ActionData } = $props();
  const { template } = data;

  // Edit mode state
  let isEditing = $state(false);
  let showDeleteConfirm = $state(false);

  // Form state
  let name = $state(template.name);
  let beanId = $state(template.bean_id || '');
  let grindSetting = $state(template.grind_setting || '');
  let coffeeWeight = $state(template.coffee_weight_grams?.toString() || '');
  let waterWeight = $state(template.water_weight_grams?.toString() || '');
  let waterTemp = $state(template.water_temp_fahrenheit?.toString() || '');
  let bloomTime = $state(template.bloom_time_seconds?.toString() || '');
  let notes = $state(template.notes || '');

  // Custom enhance to exit edit mode on success
  function handleUpdateEnhance() {
    return enhance(this, {
      onResult: async ({ result }) => {
        if (result.type === 'success') {
          isEditing = false;
          await invalidateAll();
        }
      }
    });
  }
</script>

<svelte:head>
  <title>{template.name} - Brewery</title>
</svelte:head>

<div class="container mx-auto px-4 py-6 max-w-3xl">
  <div class="mb-6">
    <a href="/templates" class="text-blue-600 hover:text-blue-800 text-sm font-medium">
      ← Back to Templates
    </a>
  </div>

  {#if form?.success}
    <div class="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg mb-6">
      Template updated successfully!
    </div>
  {/if}

  {#if form?.error}
    <div class="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-6">
      {form.error}
    </div>
  {/if}

  <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    {#if !isEditing}
      <!-- View Mode -->
      <div class="mb-6">
        <h1 class="text-3xl font-bold text-gray-900">{template.name}</h1>
        {#if template.beans}
          <p class="text-lg text-gray-600 mt-1">
            Default Bean: <span class="font-medium">{template.beans.name}</span>
          </p>
        {/if}
      </div>

      <div class="space-y-6">
        <div>
          <h2 class="text-lg font-semibold text-gray-900 mb-3">Brew Parameters</h2>
          <dl class="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            {#if template.grind_setting}
              <div>
                <dt class="text-sm font-medium text-gray-500">Grind Setting</dt>
                <dd class="mt-1 text-sm text-gray-900 font-medium">{template.grind_setting}</dd>
              </div>
            {/if}

            {#if template.coffee_weight_grams}
              <div>
                <dt class="text-sm font-medium text-gray-500">Coffee Weight</dt>
                <dd class="mt-1 text-sm text-gray-900 font-medium">
                  {template.coffee_weight_grams}g
                </dd>
              </div>
            {/if}

            {#if template.water_weight_grams}
              <div>
                <dt class="text-sm font-medium text-gray-500">Water Weight</dt>
                <dd class="mt-1 text-sm text-gray-900 font-medium">
                  {template.water_weight_grams}g
                </dd>
              </div>
            {/if}

            {#if template.water_temp_fahrenheit}
              <div>
                <dt class="text-sm font-medium text-gray-500">Water Temperature</dt>
                <dd class="mt-1 text-sm text-gray-900 font-medium">
                  {template.water_temp_fahrenheit}°F
                </dd>
              </div>
            {/if}

            {#if template.coffee_weight_grams && template.water_weight_grams}
              <div>
                <dt class="text-sm font-medium text-gray-500">Brew Ratio</dt>
                <dd class="mt-1 text-sm text-gray-900 font-medium">
                  {calculateBrewRatio(template.coffee_weight_grams, template.water_weight_grams)}
                </dd>
              </div>
            {/if}

            {#if template.bloom_time_seconds}
              <div>
                <dt class="text-sm font-medium text-gray-500">Bloom Time</dt>
                <dd class="mt-1 text-sm text-gray-900 font-medium">
                  {formatTime(template.bloom_time_seconds)}
                </dd>
              </div>
            {/if}
          </dl>
        </div>

        {#if template.notes}
          <div class="pt-6 border-t border-gray-200">
            <h3 class="text-sm font-medium text-gray-500 mb-2">Notes</h3>
            <p class="text-sm text-gray-900 whitespace-pre-wrap">{template.notes}</p>
          </div>
        {/if}

        <div class="pt-6 border-t border-gray-200">
          <p class="text-xs text-gray-500">
            Created {formatDate(template.created_at)}
            {#if template.updated_at !== template.created_at}
              • Last updated {formatDate(template.updated_at)}
            {/if}
          </p>
        </div>
      </div>

      <div class="mt-6 flex gap-3">
        <button
          type="button"
          onclick={() => (isEditing = true)}
          class="flex-1 btn-touch bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          Edit Template
        </button>
        <button
          type="button"
          onclick={() => (showDeleteConfirm = true)}
          class="btn-touch bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
        >
          Delete
        </button>
      </div>
    {:else}
      <!-- Edit Mode -->
      <h2 class="text-2xl font-bold text-gray-900 mb-6">Edit Template</h2>

      <form method="POST" action="?/update" use:handleUpdateEnhance class="space-y-6">
        <div>
          <label for="name" class="block text-sm font-medium text-gray-700 mb-1">
            Template Name <span class="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            required
            bind:value={name}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label for="bean_id" class="block text-sm font-medium text-gray-700 mb-1">
            Default Bean (Optional)
          </label>
          <select
            id="bean_id"
            name="bean_id"
            bind:value={beanId}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">No default bean</option>
            {#each data.beans as bean}
              <option value={bean.id}>{bean.name}</option>
            {/each}
          </select>
        </div>

        <div>
          <label for="grind_setting" class="block text-sm font-medium text-gray-700 mb-1">
            Grind Setting
          </label>
          <input
            type="text"
            id="grind_setting"
            name="grind_setting"
            bind:value={grindSetting}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label for="coffee_weight_grams" class="block text-sm font-medium text-gray-700 mb-1">
              Coffee Weight (g)
            </label>
            <input
              type="number"
              id="coffee_weight_grams"
              name="coffee_weight_grams"
              step="0.1"
              min="0"
              bind:value={coffeeWeight}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label for="water_weight_grams" class="block text-sm font-medium text-gray-700 mb-1">
              Water Weight (g)
            </label>
            <input
              type="number"
              id="water_weight_grams"
              name="water_weight_grams"
              step="0.1"
              min="0"
              bind:value={waterWeight}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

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
            placeholder="e.g., 200.0"
          />
          <p class="mt-1 text-sm text-gray-500">
            Typical range: 185-205°F for pourover
          </p>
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

        <div>
          <label for="notes" class="block text-sm font-medium text-gray-700 mb-1">
            Notes
          </label>
          <textarea
            id="notes"
            name="notes"
            rows="3"
            bind:value={notes}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          ></textarea>
        </div>

        <div class="flex gap-3 pt-4">
          <button
            type="submit"
            class="flex-1 btn-touch bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Save Changes
          </button>
          <button
            type="button"
            onclick={() => (isEditing = false)}
            class="flex-1 btn-touch bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    {/if}
  </div>

  <!-- Delete Confirmation Modal -->
  {#if showDeleteConfirm}
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-2">Delete Template?</h3>
        <p class="text-sm text-gray-600 mb-6">
          Are you sure you want to delete "{template.name}"? This action cannot be undone.
        </p>
        <div class="flex gap-3">
          <form method="POST" action="?/delete" use:enhance class="flex-1">
            <button
              type="submit"
              class="w-full btn-touch bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
            >
              Delete Template
            </button>
          </form>
          <button
            type="button"
            onclick={() => (showDeleteConfirm = false)}
            class="flex-1 btn-touch bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  {/if}
</div>
