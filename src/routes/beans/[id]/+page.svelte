<script lang="ts">
  import { enhance } from '$app/forms';
  import { invalidateAll } from '$app/navigation';
  import { formatDate, getRoastLevelColor } from '$lib/utils';
  import type { PageData, ActionData } from './$types';

  let { data, form }: { data: PageData; form: ActionData } = $props();
  const { bean } = data;

  // Edit mode state
  let isEditing = $state(false);

  // Form state
  let name = $state(bean.name);
  let origin = $state(bean.origin || '');
  let roastLevel = $state(bean.roast_level || '');
  let roaster = $state(bean.roaster || '');
  let roastDate = $state(bean.roast_date || '');
  let purchaseDate = $state(bean.purchase_date || '');
  let blendComposition = $state(bean.blend_composition || '');
  let notes = $state(bean.notes || '');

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
  <title>{bean.name} - Brewery</title>
</svelte:head>

<div class="container mx-auto px-4 py-6 max-w-3xl">
  <div class="mb-6">
    <a href="/beans" class="text-blue-600 hover:text-blue-800 text-sm font-medium">
      ← Back to Beans
    </a>
  </div>

  {#if form?.success}
    <div class="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg mb-6">
      Bean updated successfully!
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
      <div class="flex items-start justify-between mb-6">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">{bean.name}</h1>
          {#if bean.origin}
            <p class="text-lg text-gray-600 mt-1">{bean.origin}</p>
          {/if}
        </div>
        {#if bean.roast_level}
          <span
            class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium {getRoastLevelColor(
              bean.roast_level
            )}"
          >
            {bean.roast_level} roast
          </span>
        {/if}
      </div>

      <dl class="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
        {#if bean.roaster}
          <div>
            <dt class="text-sm font-medium text-gray-500">Roaster</dt>
            <dd class="mt-1 text-sm text-gray-900">{bean.roaster}</dd>
          </div>
        {/if}

        {#if bean.roast_date}
          <div>
            <dt class="text-sm font-medium text-gray-500">Roast Date</dt>
            <dd class="mt-1 text-sm text-gray-900">{formatDate(bean.roast_date)}</dd>
          </div>
        {/if}

        {#if bean.purchase_date}
          <div>
            <dt class="text-sm font-medium text-gray-500">Purchase Date</dt>
            <dd class="mt-1 text-sm text-gray-900">{formatDate(bean.purchase_date)}</dd>
          </div>
        {/if}

        {#if bean.blend_composition}
          <div class="sm:col-span-2">
            <dt class="text-sm font-medium text-gray-500">Blend Composition</dt>
            <dd class="mt-1 text-sm text-gray-900">{bean.blend_composition}</dd>
          </div>
        {/if}
      </dl>

      {#if bean.notes}
        <div class="mt-6 pt-6 border-t border-gray-200">
          <h3 class="text-sm font-medium text-gray-500 mb-2">Notes</h3>
          <p class="text-sm text-gray-900 whitespace-pre-wrap">{bean.notes}</p>
        </div>
      {/if}

      <div class="mt-6 pt-6 border-t border-gray-200">
        <p class="text-xs text-gray-500">Added {formatDate(bean.created_at)}</p>
      </div>

      <div class="mt-6 flex flex-col gap-3">
        <div class="flex gap-3">
          <button
            type="button"
            onclick={() => (isEditing = true)}
            class="flex-1 btn-touch bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Edit Bean
          </button>
          <a
            href="/beans"
            class="flex-1 btn-touch bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors text-center flex items-center justify-center"
          >
            Back to List
          </a>
        </div>

        {#if bean.is_archived}
          <form method="POST" action="?/unarchive" use:enhance>
            <button
              type="submit"
              class="w-full btn-touch bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
            >
              Unarchive Bean
            </button>
          </form>
        {:else}
          <form method="POST" action="?/archive" use:enhance>
            <button
              type="submit"
              class="w-full btn-touch bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors"
            >
              Archive Bean
            </button>
          </form>
        {/if}
      </div>
    {:else}
      <!-- Edit Mode -->
      <h2 class="text-2xl font-bold text-gray-900 mb-6">Edit Bean</h2>

      <form method="POST" action="?/update" use:handleUpdateEnhance class="space-y-6">
        <div>
          <label for="name" class="block text-sm font-medium text-gray-700 mb-1">
            Bean Name <span class="text-red-500">*</span>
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
          <label for="origin" class="block text-sm font-medium text-gray-700 mb-1">
            Origin
          </label>
          <input
            type="text"
            id="origin"
            name="origin"
            bind:value={origin}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label for="roast_level" class="block text-sm font-medium text-gray-700 mb-1">
            Roast Level
          </label>
          <select
            id="roast_level"
            name="roast_level"
            bind:value={roastLevel}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select roast level</option>
            <option value="light">Light</option>
            <option value="medium">Medium</option>
            <option value="dark">Dark</option>
          </select>
        </div>

        <div>
          <label for="roaster" class="block text-sm font-medium text-gray-700 mb-1">
            Roaster
          </label>
          <input
            type="text"
            id="roaster"
            name="roaster"
            bind:value={roaster}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label for="roast_date" class="block text-sm font-medium text-gray-700 mb-1">
            Roast Date
          </label>
          <input
            type="date"
            id="roast_date"
            name="roast_date"
            bind:value={roastDate}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label for="purchase_date" class="block text-sm font-medium text-gray-700 mb-1">
            Purchase Date
          </label>
          <input
            type="date"
            id="purchase_date"
            name="purchase_date"
            bind:value={purchaseDate}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label for="blend_composition" class="block text-sm font-medium text-gray-700 mb-1">
            Blend Composition
          </label>
          <input
            type="text"
            id="blend_composition"
            name="blend_composition"
            bind:value={blendComposition}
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
</div>
