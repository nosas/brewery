<script lang="ts">
  import { formatRelativeTime, calculateAverageRating, getRatingDisplay } from '$lib/utils';

  let { brew }: { brew: any } = $props();

  const avgRating = calculateAverageRating(brew);
</script>

<a
  href="/brews/{brew.id}"
  class="block bg-white rounded-lg shadow hover:shadow-md transition-shadow p-4 border border-gray-200 {brew.is_draft
    ? 'border-l-4 border-l-yellow-500'
    : ''}"
>
  <div class="flex items-start justify-between mb-2">
    <div class="flex-1 min-w-0">
      <h3 class="text-lg font-semibold text-gray-900 truncate">
        {brew.beans?.name || 'Unknown Bean'}
      </h3>
      <p class="text-sm text-gray-500">
        {formatRelativeTime(brew.brew_date)}
      </p>
    </div>
    <div class="ml-3 flex flex-col items-end gap-1">
      {#if brew.is_draft}
        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
          Draft
        </span>
      {:else if avgRating !== null}
        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          {avgRating.toFixed(1)} / 5
        </span>
      {/if}
      {#if brew.is_experiment}
        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
          Experiment
        </span>
      {/if}
    </div>
  </div>

  <dl class="grid grid-cols-2 gap-x-4 gap-y-1 text-sm mt-3">
    <div>
      <dt class="text-gray-500">Grind</dt>
      <dd class="font-medium text-gray-900">{brew.grind_setting}</dd>
    </div>
    <div>
      <dt class="text-gray-500">Ratio</dt>
      <dd class="font-medium text-gray-900">
        {brew.coffee_weight_grams}g : {brew.water_weight_grams}g
      </dd>
    </div>
  </dl>

  {#if brew.templates}
    <p class="text-xs text-gray-500 mt-2">
      Template: {brew.templates.name}
    </p>
  {/if}

  {#if brew.blend_details}
    <div class="mt-2 px-2 py-1 bg-amber-50 border border-amber-200 rounded text-xs text-amber-800">
      Blend: {brew.blend_details}
    </div>
  {/if}

  {#if brew.notes && !brew.is_draft}
    <p class="text-sm text-gray-600 mt-2 line-clamp-2">
      {brew.notes}
    </p>
  {/if}
</a>

<style>
  .line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
</style>
