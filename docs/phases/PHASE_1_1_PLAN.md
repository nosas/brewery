# Phase 1.1: Bean Management - Implementation Plan

**Goal**: Enable users to add, view, and manage coffee beans

**User Story**: Story 2.1 - Add New Coffee Beans (P0)

## Tasks

### 1. Create Beans List Page (`/beans`)
- **File**: `src/routes/beans/+page.svelte`
- **File**: `src/routes/beans/+page.server.ts`
- **Features**:
  - Load all active (non-archived) beans from database
  - Display in grid/list layout
  - Show "Add Bean" button
  - Empty state if no beans
- **Acceptance**: Can view list of beans, see roast level and origin

### 2. Create BeanCard Component
- **File**: `src/lib/components/BeanCard.svelte`
- **Features**:
  - Display bean name, origin, roast level
  - Roast level badge with color coding (light=yellow, medium=orange, dark=gray)
  - Clickable to navigate to detail view
  - Mobile-friendly card layout
- **Acceptance**: Each bean displays clearly with roast level badge

### 3. Create Add Bean Form (`/beans/new`)
- **File**: `src/routes/beans/new/+page.svelte`
- **File**: `src/routes/beans/new/+page.server.ts`
- **Features**:
  - Form with fields: Name (required), Origin, Roast Level (dropdown), Roaster, Roast Date, Purchase Date, Blend Composition, Notes
  - Mobile-optimized form inputs (min 16px font)
  - Client-side and server-side validation
  - Success/error feedback
  - Redirect to beans list after successful creation
- **Acceptance**: Can add new bean in <60 seconds, validates required fields

### 4. Server-Side Form Action
- **File**: `src/routes/beans/new/+page.server.ts`
- **Features**:
  - Handle form submission
  - Validate required fields (name)
  - Insert to Supabase beans table
  - Return success/error status
  - Progressive enhancement (works without JS)
- **Acceptance**: Bean saves to database, appears in list

### 5. Bean Detail View (`/beans/[id]`)
- **File**: `src/routes/beans/[id]/+page.svelte`
- **File**: `src/routes/beans/[id]/+page.server.ts`
- **Features**:
  - Display all bean information
  - Edit capability (later in Phase 1)
  - Archive button (Phase 1.5)
  - List of brews using this bean (later)
- **Acceptance**: Can view all bean details

### 6. Navigation
- **File**: `src/routes/+layout.svelte`
- **Features**:
  - Add navigation bar with links: Home, Beans, Templates, New Brew
  - Mobile-friendly nav (bottom bar or hamburger)
  - Active route highlighting
- **Acceptance**: Can navigate between all pages

## Files to Create

```
src/
├── routes/
│   ├── beans/
│   │   ├── +page.svelte          # Beans list
│   │   ├── +page.server.ts       # Load beans
│   │   ├── new/
│   │   │   ├── +page.svelte      # Add bean form
│   │   │   └── +page.server.ts   # Form action
│   │   └── [id]/
│   │       ├── +page.svelte      # Bean detail
│   │       └── +page.server.ts   # Load bean
│   └── +layout.svelte            # Updated with nav
└── lib/
    └── components/
        └── BeanCard.svelte        # Bean list item
```

## Acceptance Criteria (Story 2.1)

- [ ] "Add Bean" button on beans page
- [ ] Form includes all fields (Name required, others optional)
- [ ] Can save bean and return to bean list
- [ ] New bean appears in bean selector (tested later in Phase 1.3)
- [ ] Form takes <60 seconds to complete
- [ ] Mobile-optimized form layout

## Testing Checklist

- [ ] Can navigate to /beans
- [ ] Beans list shows sample data from seed
- [ ] Can click "Add Bean" button
- [ ] Form validates name as required
- [ ] Can submit form with only name
- [ ] Can submit form with all fields
- [ ] Bean appears in list after creation
- [ ] Can click bean card to view detail
- [ ] Detail page shows all bean information
- [ ] Navigation works between all pages
- [ ] Form works on mobile viewport (320px+)
- [ ] Roast level badge colors display correctly

## Technical Notes

### Form Validation Pattern
```typescript
// Client-side validation
let errors = {};
function validate() {
  errors = {};
  if (!name) errors.name = 'Name is required';
  return Object.keys(errors).length === 0;
}

// Server-side validation
if (!data.get('name')) {
  return fail(400, { error: 'Name is required' });
}
```

### Supabase Insert Pattern
```typescript
const { data: bean, error } = await supabase
  .from('beans')
  .insert({
    name: formData.get('name'),
    origin: formData.get('origin') || null,
    roast_level: formData.get('roast_level') || null,
    // ...
  })
  .select()
  .single();
```

### Mobile-First Form
- Use `<input type="text" class="w-full text-base">` (min 16px to prevent iOS zoom)
- Use `<select>` for roast level dropdown
- Use `<textarea>` for notes
- Touch-friendly submit button: `class="btn-touch bg-blue-600 text-white"`

## Commit Message

```
feat(beans): add bean management with CRUD operations

- Create /beans route with list view
- Implement BeanCard component with roast level badges
- Create /beans/new route with add bean form
- Add server-side form validation and Supabase insert
- Create /beans/[id] detail view
- Update main layout with navigation
- Mobile-optimized forms (16px min font size)

User Story: Story 2.1 - Add New Coffee Beans
Acceptance: Can add and view beans in <60 seconds
```

## Time Estimate

**Total**: ~1-1.5 hours
- Beans list page: 15 min
- BeanCard component: 15 min
- Add bean form: 30 min
- Detail view: 15 min
- Navigation: 15 min
- Testing: 15 min

## Next Phase

After Phase 1.1 complete → Phase 1.2: Template Management
