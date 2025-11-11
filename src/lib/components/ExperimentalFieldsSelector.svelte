<script lang="ts">
  let {
    experimentalFields = $bindable(new Set<string>())
  }: {
    experimentalFields: Set<string>;
  } = $props();

  const fields = [
    { value: 'grind_setting', label: 'Grind Setting' },
    { value: 'coffee_weight_grams', label: 'Coffee Weight' },
    { value: 'water_weight_grams', label: 'Water Weight' },
    { value: 'water_temp_fahrenheit', label: 'Water Temperature' },
    { value: 'bloom_time_seconds', label: 'Bloom Time' },
    { value: 'total_brew_time_seconds', label: 'Total Brew Time' }
  ];

  function toggleField(fieldName: string) {
    const newSet = new Set(experimentalFields);
    if (newSet.has(fieldName)) {
      newSet.delete(fieldName);
    } else {
      newSet.add(fieldName);
    }
    experimentalFields = newSet;
  }
</script>

<div>
  <label class="block text-sm font-medium text-purple-900 mb-2">
    Select Experimental Fields
  </label>
  <p class="text-xs text-purple-700 mb-2">
    Check which parameters you're experimenting with. This helps group and compare related brews.
  </p>
  <div class="space-y-2">
    {#each fields as field}
      <label class="flex items-center gap-2">
        <input
          type="checkbox"
          name="experimental_fields"
          value={field.value}
          checked={experimentalFields.has(field.value)}
          onchange={() => toggleField(field.value)}
          class="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
        />
        <span class="text-sm text-purple-900">{field.label}</span>
      </label>
    {/each}
  </div>
</div>
