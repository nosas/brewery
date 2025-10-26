<script lang="ts">
  import { enhance } from '$app/forms';
  import imageCompression from 'browser-image-compression';

  let {
    brewId,
    images = [],
    onUploadSuccess
  }: {
    brewId: string;
    images: any[];
    onUploadSuccess?: () => void;
  } = $props();

  let selectedFile = $state<File | null>(null);
  let compressedFile = $state<File | null>(null);
  let fileInput = $state<HTMLInputElement | null>(null);
  let imageType = $state<'brew_photo' | 'grind_photo'>('brew_photo');
  let uploading = $state(false);
  let compressing = $state(false);
  let previewUrl = $state<string | null>(null);
  let originalSize = $state<number>(0);
  let compressedSize = $state<number>(0);

  async function handleFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Validate file size (10MB max before compression)
    if (file.size > 10 * 1024 * 1024) {
      alert('Image must be smaller than 10MB');
      return;
    }

    originalSize = file.size;
    compressing = true;

    try {
      // Compression options (targeting 80-90% reduction)
      const options = {
        maxSizeMB: 0.5, // 500KB target
        maxWidthOrHeight: 1920,
        useWebWorker: true,
        fileType: 'image/webp', // WebP for best compression
        initialQuality: 0.85
      };

      // Compress image
      const compressed = await imageCompression(file, options);
      compressedSize = compressed.size;

      console.log('Image compression:');
      console.log('Original:', (originalSize / 1024 / 1024).toFixed(2), 'MB');
      console.log('Compressed:', (compressedSize / 1024).toFixed(0), 'KB');
      console.log('Savings:', (((originalSize - compressedSize) / originalSize) * 100).toFixed(1), '%');

      selectedFile = file; // Keep original for display purposes
      compressedFile = compressed; // Store compressed for upload
      previewUrl = URL.createObjectURL(compressed);
    } catch (error) {
      console.error('Compression failed, using original:', error);
      // Fallback to original if compression fails
      selectedFile = file;
      compressedFile = file;
      compressedSize = file.size;
      previewUrl = URL.createObjectURL(file);
    } finally {
      compressing = false;
    }
  }

  function cancelUpload() {
    selectedFile = null;
    compressedFile = null;
    originalSize = 0;
    compressedSize = 0;
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = null;
    }
    if (fileInput) {
      fileInput.value = '';
    }
  }
</script>

<div class="space-y-4">
  <!-- Upload Form -->
  {#if !selectedFile}
    <div>
      <label
        for="image-upload"
        class="block w-full p-6 border-2 border-dashed border-gray-300 rounded-lg text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
      >
        <svg
          class="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        <p class="mt-2 text-sm text-gray-600">
          Click to upload photo (max 5MB)
        </p>
        <p class="text-xs text-gray-500">JPG, PNG, or WebP</p>
      </label>
      <input
        id="image-upload"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onchange={handleFileSelect}
        bind:this={fileInput}
        class="hidden"
      />
    </div>

    <!-- Compressing Indicator -->
    {#if compressing}
      <div class="text-center py-4">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p class="mt-2 text-sm text-gray-600">Compressing image...</p>
      </div>
    {/if}
  {:else if !compressing}
    <!-- Preview and Upload -->
    <div class="border border-gray-200 rounded-lg p-4">
      <div class="mb-4">
        <img src={previewUrl} alt="Preview" class="w-full rounded-lg max-h-64 object-cover" />
      </div>

      <!-- Compression Stats -->
      {#if originalSize > 0 && compressedSize > 0}
        <div class="mb-4 px-3 py-2 bg-green-50 border border-green-200 rounded-lg">
          <p class="text-xs font-medium text-green-900 mb-1">Image Optimized</p>
          <div class="flex items-center justify-between text-xs text-green-800">
            <span>
              {(originalSize / 1024 / 1024).toFixed(2)}MB → {(compressedSize / 1024).toFixed(0)}KB
            </span>
            <span class="font-semibold">
              {(((originalSize - compressedSize) / originalSize) * 100).toFixed(0)}% smaller
            </span>
          </div>
        </div>
      {/if}

      <div class="mb-4">
        <label class="block text-sm font-medium text-gray-700 mb-2">Image Type</label>
        <div class="flex gap-3">
          <label class="flex-1 flex items-center justify-center gap-2 p-3 border-2 rounded-lg cursor-pointer transition-colors {imageType ===
          'brew_photo'
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 hover:bg-gray-50'}">
            <input
              type="radio"
              bind:group={imageType}
              value="brew_photo"
              class="text-blue-600"
            />
            <span class="text-sm font-medium">Brew Photo</span>
          </label>
          <label class="flex-1 flex items-center justify-center gap-2 p-3 border-2 rounded-lg cursor-pointer transition-colors {imageType ===
          'grind_photo'
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 hover:bg-gray-50'}">
            <input
              type="radio"
              bind:group={imageType}
              value="grind_photo"
              class="text-blue-600"
            />
            <span class="text-sm font-medium">Grind Photo</span>
          </label>
        </div>
      </div>

      <form
        method="POST"
        action="?/uploadImage"
        use:enhance={({ formData }) => {
          uploading = true;

          // Remove any existing image field and add our compressed file
          formData.delete('image');
          if (compressedFile) {
            formData.append('image', compressedFile, compressedFile.name);
            console.log('Adding compressed file to FormData:', compressedFile.name, compressedFile.size, 'bytes');
          }

          return async ({ update }) => {
            await update();
            uploading = false;
            cancelUpload();
          };
        }}
        enctype="multipart/form-data"
      >
        <input type="hidden" name="brew_id" value={brewId} />
        <input type="hidden" name="image_type" value={imageType} />

        <div class="flex gap-3">
          <button
            type="submit"
            disabled={uploading || !selectedFile}
            class="flex-1 btn-touch bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {uploading ? 'Uploading...' : 'Upload Image'}
          </button>
          <button
            type="button"
            onclick={cancelUpload}
            class="btn-touch bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  {/if}

  <!-- Existing Images -->
  {#if images.length > 0}
    <div class="grid grid-cols-2 gap-4">
      {#each images as image}
        <div class="relative group">
          <img
            src={image.image_url}
            alt={image.image_type}
            class="w-full h-48 object-cover rounded-lg border border-gray-200"
          />
          <div class="absolute top-2 right-2">
            <span
              class="px-2 py-1 text-xs font-medium rounded bg-black bg-opacity-60 text-white"
            >
              {image.image_type === 'brew_photo' ? 'Brew' : 'Grind'}
            </span>
          </div>
          <form method="POST" action="?/deleteImage" use:enhance class="absolute bottom-2 right-2">
            <input type="hidden" name="image_id" value={image.id} />
            <button
              type="submit"
              class="px-3 py-1.5 text-xs font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              Delete
            </button>
          </form>
        </div>
      {/each}
    </div>
  {/if}
</div>
