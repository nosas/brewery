<script lang="ts">
  import { calculateBrewRatio } from '$lib/utils';

  let { template }: { template: any } = $props();
</script>

<a
  href="/templates/{template.id}"
  class="block bg-white rounded-lg shadow hover:shadow-md transition-shadow p-4 border border-gray-200"
>
  <div class="flex items-start justify-between mb-3">
    <h3 class="text-lg font-semibold text-gray-900">
      {template.name}
    </h3>
    {#if template.beans}
      <span class="ml-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
        {template.beans.name}
      </span>
    {/if}
  </div>

  <dl class="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
    {#if template.grind_setting}
      <div>
        <dt class="text-gray-500">Grind</dt>
        <dd class="font-medium text-gray-900">{template.grind_setting}</dd>
      </div>
    {/if}

    {#if template.coffee_weight_grams && template.water_weight_grams}
      <div>
        <dt class="text-gray-500">Ratio</dt>
        <dd class="font-medium text-gray-900">
          {calculateBrewRatio(template.coffee_weight_grams, template.water_weight_grams)}
        </dd>
      </div>

      <div>
        <dt class="text-gray-500">Coffee</dt>
        <dd class="font-medium text-gray-900">{template.coffee_weight_grams}g</dd>
      </div>

      <div>
        <dt class="text-gray-500">Water</dt>
        <dd class="font-medium text-gray-900">{template.water_weight_grams}g</dd>
      </div>
    {/if}
  </dl>

  {#if template.notes}
    <p class="text-sm text-gray-600 mt-3 line-clamp-2">
      {template.notes}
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
