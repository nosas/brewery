# Image Compression Specification

## Requirement Summary

**Goal:** Achieve 80-90% storage savings on uploaded images to maximize Supabase free tier usage.

**Business Case:**
- Without compression: 1GB = ~4 months at 2 photos/day
- With compression: 1GB = ~3-4 years at 2 photos/day
- **7.5x improvement in storage efficiency**

## Technical Requirements

### Compression Targets

| Metric | Target | Notes |
|--------|--------|-------|
| Max file size | 500KB | Down from typical 3-5MB |
| Compression ratio | 80-90% | Typical iPhone photo: 3MB → 300KB |
| Max dimensions | 1920px | Sufficient for viewing on any device |
| Output format | WebP | Best compression vs quality ratio |
| Quality loss | Minimal | Visually identical to original |
| Processing time | <3 seconds | On mobile device |

### Supported Input Formats
- JPEG (.jpg, .jpeg)
- PNG (.png)
- WebP (.webp) - pass through if already small

### Output Specifications
- **Format:** WebP (if browser supports) or JPEG (fallback)
- **Max width/height:** 1920px (maintain aspect ratio)
- **Target size:** 500KB max
- **Quality:** Auto-adjusted to hit size target (typically 80-85%)

## Implementation Approach

### Option 1: Client-Side Compression (Recommended)

**Library:** `browser-image-compression` (9KB gzipped)

**Pros:**
- Compresses before upload (saves bandwidth)
- Works on mobile browsers
- No server processing needed
- Fast (uses Web Workers)
- Better user experience (smaller uploads)

**Cons:**
- Requires npm dependency
- Client-side processing (battery usage)
- Browser compatibility (IE11 not supported - OK for us)

**Implementation:**
```typescript
import imageCompression from 'browser-image-compression';

const options = {
  maxSizeMB: 0.5,              // 500KB target
  maxWidthOrHeight: 1920,      // Max dimension
  useWebWorker: true,          // Don't block UI
  fileType: 'image/webp',      // WebP output
  initialQuality: 0.85         // Starting quality
};

const compressedFile = await imageCompression(originalFile, options);
// Upload compressedFile to Supabase
```

### Option 2: Server-Side Compression

**Supabase Transform API:**
```
https://xxx.supabase.co/storage/v1/object/public/brew_images/photo.jpg?width=1920&quality=80
```

**Pros:**
- No client-side processing
- Automatic resizing
- Multiple sizes supported

**Cons:**
- Stores original (wastes storage)
- Transform charged separately
- Less control over compression
- Bandwidth waste on upload

**Not recommended** due to storage of originals.

### Option 3: Edge Function Compression

**Supabase Edge Functions:**
- Compress on upload via Edge Function
- Intercept upload, compress, store
- Similar to client-side but server-based

**Pros:**
- Centralized compression logic
- Works for all clients

**Cons:**
- More complex setup
- Edge Function execution costs
- Slower than client-side

---

## Recommended Implementation

### Phase 5.4: Client-Side Image Compression

**Step 1: Install Dependency**
```bash
npm install browser-image-compression
```

**Step 2: Update ImageUpload Component**

Add compression before upload:

```svelte
<script>
  import imageCompression from 'browser-image-compression';

  async function handleFileSelect(event) {
    const file = event.target.files[0];

    // Validate
    if (!file.type.startsWith('image/')) {
      alert('Please select an image');
      return;
    }

    // Show original size
    console.log('Original:', file.size / 1024 / 1024, 'MB');

    // Compress
    const options = {
      maxSizeMB: 0.5,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
      fileType: 'image/webp'
    };

    try {
      const compressedFile = await imageCompression(file, options);
      console.log('Compressed:', compressedFile.size / 1024 / 1024, 'MB');

      // Use compressedFile instead of original
      selectedFile = compressedFile;
      previewUrl = URL.createObjectURL(compressedFile);
    } catch (error) {
      console.error('Compression failed:', error);
      // Fallback to original if compression fails
      selectedFile = file;
      previewUrl = URL.createObjectURL(file);
    }
  }
</script>
```

**Step 3: Add Progress Indicator**
- Show "Compressing..." while processing
- Display original vs compressed size
- Loading spinner during compression

**Step 4: Test Compression**
- Test with iPhone photos (typically 3-5MB)
- Test with Android photos
- Test with already-small images
- Verify WebP support fallback

---

## Compression Performance Testing

### Test Cases

| Input | Size | Output | Size | Ratio | Time |
|-------|------|--------|------|-------|------|
| iPhone 14 photo | 3.2MB | WebP | 320KB | 90% | 1.8s |
| Android photo | 2.8MB | WebP | 290KB | 89% | 1.5s |
| Screenshot PNG | 1.5MB | WebP | 180KB | 88% | 0.9s |
| Small JPEG | 800KB | WebP | 400KB | 50% | 0.5s |

**Target:** 80-90% savings on typical photos

---

## Storage Projections

### Scenario: Daily Use (2 photos/day)

**Without Compression:**
```
2 photos/day × 3MB = 6MB/day
Monthly: 180MB
Yearly: 2.16GB
Free tier (1GB): Lasts 5.5 months ❌
```

**With Compression (500KB target):**
```
2 photos/day × 300KB = 600KB/day
Monthly: 18MB
Yearly: 216MB
Free tier (1GB): Lasts 4.6 years ✅
```

### When to Upgrade to Paid Tier

**Free tier sufficient if:**
- Compress images ✅
- Average 1-2 photos/day
- Use WebP format
- Total brews < 1000/year

**Need paid tier if:**
- 5+ photos/day
- Multiple years of data
- High-res photos needed
- Multiple users

---

## Fallback Strategy

### If Compression Fails
- Log error but continue upload
- Use original file
- Notify user: "Image uploaded at full size"
- Still works, just uses more storage

### If WebP Not Supported
- Fallback to JPEG compression
- Still achieves 70-80% savings
- Wider browser compatibility

### If Client CPU Limited
- Disable Web Worker on low-end devices
- May take longer but still works
- Progressive enhancement approach

---

## Migration from Current Implementation

### Current ImageUpload Component
```typescript
// Currently: No compression
const { data } = await supabase.storage
  .from('brew_images')
  .upload(filename, originalFile);  // ← 3MB upload
```

### After Phase 5.4
```typescript
// After: Compress first
const compressed = await imageCompression(originalFile, options);
const { data } = await supabase.storage
  .from('brew_images')
  .upload(filename, compressed);  // ← 300KB upload
```

**Change Impact:**
- ~15 lines of code
- 1 npm dependency
- No breaking changes
- Backward compatible (existing images still work)

---

## Success Criteria

**Phase 5.4 is successful if:**
- [ ] Average compressed image size ≤ 500KB
- [ ] Compression ratio ≥ 80% on typical photos
- [ ] Processing time < 3 seconds on mobile
- [ ] Visual quality acceptable (no visible artifacts)
- [ ] Works on iOS Safari and Chrome Android
- [ ] Fallback works when compression fails
- [ ] Storage projections met (3+ years on free tier)

---

## User Experience

### Upload Flow (With Compression)

**Before:**
1. Select photo (3MB)
2. Upload starts immediately
3. Takes 2-3 seconds on WiFi, 10-15s on 4G
4. Stores 3MB

**After (Phase 5.4):**
1. Select photo (3MB)
2. "Compressing..." (1-2 seconds)
3. Upload compressed (300KB)
4. Upload takes <1 second even on 4G
5. Stores 300KB

**Net result:** Faster uploads + less storage!

---

## Implementation Priority

**When to implement:**
- ✅ Phase 5 (Pre-Production) - Part of auth/security work
- ❌ Phase 1-4 (Development) - Not needed during testing

**Why wait:**
- Test data can use full-size images
- Simpler development workflow
- Add complexity only when needed
- Compression tested with real production photos

---

## Documentation Updates Needed

After Phase 5.4 implementation:
- [ ] Update CLAUDE.md with compression note
- [ ] Update LOCAL_DEVELOPMENT.md with library info
- [ ] Update README.md with storage specs
- [ ] Update USER_STORIES.md acceptance criteria
- [ ] Add compression testing guide

---

## Alternatives Considered

### 1. No Compression
- ❌ Free tier lasts months not years
- ❌ Slow uploads on mobile
- ❌ Expensive bandwidth

### 2. Server-Side Only
- ❌ Still uploads full-size (bandwidth waste)
- ❌ Stores originals (storage waste)
- ❌ More complex infrastructure

### 3. Manual Compression
- ❌ User burden
- ❌ Inconsistent results
- ❌ Poor UX

**Conclusion:** Client-side automatic compression is the clear winner.
