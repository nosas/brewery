<script lang="ts">
  import { calculateBrewRatio } from "$lib/utils";

  let {
    grindSetting = $bindable(""),
    coffeeWeight = $bindable(""),
    waterWeight = $bindable(""),
    waterTemp = $bindable(""),
    blendDetails = $bindable(""),
    totalTime = $bindable(""),
    bloomTime = $bindable(""),
    showBrewRatio = false
  }: {
    grindSetting: string;
    coffeeWeight: string;
    waterWeight: string;
    waterTemp: string;
    blendDetails: string;
    totalTime: string;
    bloomTime: string;
    showBrewRatio?: boolean;
  } = $props();
</script>

<!-- Grind Setting -->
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

<!-- Brew Ratio Display (optional - only on edit page) -->
{#if showBrewRatio && coffeeWeight && waterWeight}
  <p class="text-sm text-gray-600">
    Brew Ratio: <span class="font-medium"
      >{calculateBrewRatio(parseFloat(coffeeWeight), parseFloat(waterWeight))}</span
    >
  </p>
{/if}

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
    bind:value={waterTemp}
    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
    placeholder="200.0"
  />
  <p class="mt-1 text-xs text-gray-500">Typical range: 185-205°F for pourover</p>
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
    bind:value={blendDetails}
    class="w-full px-3 py-2 border border-amber-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-white"
    placeholder="e.g., 10g Ethiopia Yirgacheffe + 8g Colombia Supremo"
  />
  <p class="mt-1 text-xs text-amber-700">
    For experimental blends, specify the exact beans and weights. For regular blends, create a bean
    with blend composition instead.
  </p>
</div>

<!-- Times -->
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
