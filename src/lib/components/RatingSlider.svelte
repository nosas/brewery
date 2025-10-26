<script lang="ts">
  let {
    label,
    name,
    value = $bindable(null)
  }: {
    label: string;
    name: string;
    value: number | null;
  } = $props();

  const ratings = [1, 2, 3, 4, 5];
</script>

<div class="space-y-2">
  <span class="block text-sm font-medium text-gray-700">
    {label}
  </span>

  <div class="flex gap-2" role="group" aria-label={label}>
    {#each ratings as rating}
      <button
        type="button"
        onclick={() => (value = rating)}
        class="flex-1 btn-touch rounded-lg font-semibold transition-all {value === rating
          ? 'bg-blue-600 text-white shadow-md'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
      >
        {rating}
      </button>
    {/each}
    <button
      type="button"
      onclick={() => (value = null)}
      class="px-3 py-2 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
      title="Clear rating"
    >
      ✕
    </button>
  </div>

  <!-- Hidden input for form submission -->
  <input type="hidden" {name} value={value || ''} />

  {#if value}
    <p class="text-xs text-gray-500">
      Rating: {value} / 5
      {#if value === 5}
        (Excellent!)
      {:else if value === 4}
        (Good)
      {:else if value === 3}
        (Average)
      {:else if value === 2}
        (Below Average)
      {:else if value === 1}
        (Poor)
      {/if}
    </p>
  {/if}
</div>
