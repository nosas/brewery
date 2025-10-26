<script lang="ts">
  import { getRoastLevelColor } from '$lib/utils';
  import type { Bean } from '$lib/types/database';

  let { bean }: { bean: Bean } = $props();
</script>

<a
  href="/beans/{bean.id}"
  class="block bg-white rounded-lg shadow hover:shadow-md transition-shadow p-4 border border-gray-200 {bean.is_archived
    ? 'opacity-60'
    : ''}"
>
  <div class="flex items-start justify-between">
    <div class="flex-1 min-w-0">
      <h3 class="text-lg font-semibold text-gray-900 truncate">
        {bean.name}
        {#if bean.is_archived}
          <span class="text-sm font-normal text-gray-500">(Archived)</span>
        {/if}
      </h3>
      {#if bean.origin}
        <p class="text-sm text-gray-600 mt-1">
          {bean.origin}
        </p>
      {/if}
    </div>
    {#if bean.roast_level}
      <span
        class="ml-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium {getRoastLevelColor(
          bean.roast_level
        )}"
      >
        {bean.roast_level}
      </span>
    {/if}
  </div>

  {#if bean.roaster}
    <p class="text-sm text-gray-500 mt-2">
      <span class="font-medium">Roaster:</span>
      {bean.roaster}
    </p>
  {/if}

  {#if bean.notes}
    <p class="text-sm text-gray-600 mt-2 line-clamp-2">
      {bean.notes}
    </p>
  {/if}
</a>

<style>
  /* Limit text to 2 lines with ellipsis */
  .line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
</style>
