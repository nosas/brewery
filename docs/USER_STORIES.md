# User Stories & Acceptance Criteria

## Epic 1: Quick Brew Logging

### Story 1.1: Start a Quick Brew Log
**As a** coffee enthusiast
**I want to** quickly log my brew parameters while making coffee
**So that** I can capture data without interrupting my morning routine

**Acceptance Criteria**:
- [ ] "New Brew" button is prominently displayed on home page
- [ ] Tapping opens a form with pre-filled template values
- [ ] Can select from saved templates
- [ ] Can select bean from existing beans list
- [ ] Can enter grind setting (free text)
- [ ] Can enter coffee weight in grams (decimal number)
- [ ] Can enter water weight in grams (decimal number)
- [ ] Can optionally enter bloom time and total brew time
- [ ] Form is optimized for mobile (large inputs, minimal scrolling)
- [ ] "Save Draft" button saves without requiring ratings
- [ ] Can complete entire quick log in <30 seconds
- [ ] After saving, returns to home page
- [ ] Saved brew appears in list with "DRAFT" badge

**Priority**: P0 (Critical for MVP)

---

### Story 1.2: Complete a Draft Brew with Ratings
**As a** coffee enthusiast
**I want to** add tasting notes and ratings after I've finished drinking my coffee
**So that** I can evaluate quality separately from the brewing process

**Acceptance Criteria**:
- [ ] Draft brews are visually distinct on home page (badge/highlight)
- [ ] Tapping a draft brew opens the detail/edit view
- [ ] Can add ratings for: Sweetness, Acidity, Body, Aftertaste (1-5 scale each)
- [ ] Rating inputs are large and mobile-friendly (buttons or sliders)
- [ ] Can add optional free-form notes (textarea)
- [ ] Can mark brew as "Complete" which removes draft status
- [ ] Completed brews show average rating in list view
- [ ] Can complete enhancement in <45 seconds
- [ ] Form auto-saves changes (or explicit save button)

**Priority**: P0 (Critical for MVP)

---

### Story 1.3: Edit Existing Brew
**As a** coffee enthusiast
**I want to** edit a brew log after saving it
**So that** I can correct mistakes or add forgotten details

**Acceptance Criteria**:
- [ ] Can tap any brew (draft or complete) to view details
- [ ] Detail view shows all logged parameters
- [ ] Can edit all fields (grind, weights, times, ratings, notes)
- [ ] Changes are saved to database
- [ ] Can change draft back to complete or vice versa
- [ ] Updated timestamp is recorded
- [ ] Can navigate back to list after editing

**Priority**: P1 (Important for MVP)

---

## Epic 2: Bean Management

### Story 2.1: Add New Coffee Beans
**As a** coffee enthusiast
**I want to** add new coffee beans to my collection
**So that** I can select them when logging brews

**Acceptance Criteria**:
- [ ] "Add Bean" button on beans page
- [ ] Form includes fields: Name (required), Origin, Roast Level (dropdown: light/medium/dark), Roaster, Roast Date, Purchase Date, Blend Composition, Notes
- [ ] Only Name is required, all others optional
- [ ] Can save bean and return to bean list
- [ ] New bean appears in bean selector when creating brew
- [ ] Form takes <60 seconds to complete

**Priority**: P0 (Critical for MVP)

---

### Story 2.2: View and Archive Beans
**As a** coffee enthusiast
**I want to** see all my beans and archive ones I've finished
**So that** my active bean list stays manageable

**Acceptance Criteria**:
- [ ] Bean list page shows all active (non-archived) beans
- [ ] Each bean shows: Name, Origin, Roast Level
- [ ] Can tap bean to view full details
- [ ] Can archive bean (soft delete)
- [ ] Archived beans don't appear in brew log selectors
- [ ] Can view archived beans via filter/toggle
- [ ] Cannot delete bean if brews reference it

**Priority**: P1 (Important for MVP)

---

## Epic 3: Template Management

### Story 3.1: Create Brew Template
**As a** coffee enthusiast
**I want to** save successful brew parameters as templates
**So that** I can quickly repeat good brews

**Acceptance Criteria**:
- [ ] "Create Template" button on templates page
- [ ] Form includes: Name (required), Default Bean (optional), Grind Setting, Coffee Weight, Water Weight, Bloom Time, Notes
- [ ] Can save template
- [ ] Template appears in template selector
- [ ] Form takes <60 seconds to complete

**Priority**: P0 (Critical for MVP)

---

### Story 3.2: Create Template from Existing Brew
**As a** coffee enthusiast
**I want to** convert a successful brew into a reusable template
**So that** I don't have to manually re-enter proven parameters

**Acceptance Criteria**:
- [ ] "Save as Template" button on brew detail page
- [ ] Pre-fills template form with brew's parameters
- [ ] Can edit name and adjust parameters before saving
- [ ] New template appears in template list
- [ ] Original brew is not modified

**Priority**: P2 (Nice to have for MVP)

---

### Story 3.3: Select Template When Starting Brew
**As a** coffee enthusiast
**I want to** select a template when starting a new brew
**So that** common parameters are pre-filled

**Acceptance Criteria**:
- [ ] Template selector appears at top of new brew form
- [ ] Dropdown shows all saved templates
- [ ] Selecting template pre-fills all relevant fields
- [ ] Can override any pre-filled value
- [ ] "None" option starts with blank form
- [ ] Selected template is saved with brew log (for tracking)

**Priority**: P0 (Critical for MVP)

---

## Epic 4: Brew History & Search

### Story 4.1: View Brew History
**As a** coffee enthusiast
**I want to** see a chronological list of all my brews
**So that** I can review what I've made

**Acceptance Criteria**:
- [ ] Home page shows list of brews (most recent first)
- [ ] Each brew card shows: Date/Time, Bean Name, Average Rating, Draft status
- [ ] Draft brews are visually distinct (badge, highlight, or separate section)
- [ ] List is scrollable (infinite scroll or pagination)
- [ ] Tapping a brew opens detail view
- [ ] Loads quickly (<2 seconds on mobile)

**Priority**: P0 (Critical for MVP)

---

### Story 4.2: Filter Brews
**As a** coffee enthusiast
**I want to** filter my brew history by various criteria
**So that** I can find specific brews or compare similar ones

**Acceptance Criteria**:
- [ ] Filter UI accessible from home page (button/drawer)
- [ ] Can filter by: Bean (multi-select), Date range, Rating (minimum threshold), Template used, Draft status
- [ ] Filters apply immediately or on "Apply" button
- [ ] Clear filters returns to full list
- [ ] Filter state persists during session
- [ ] Shows count of filtered results

**Priority**: P1 (Important for MVP)

---

### Story 4.3: Search Brews
**As a** coffee enthusiast
**I want to** search my brews by text
**So that** I can find specific notes or beans quickly

**Acceptance Criteria**:
- [ ] Search box on home page
- [ ] Searches: Bean name, Notes field, Experiment name
- [ ] Results update as I type (debounced)
- [ ] Can combine search with filters
- [ ] Clear search button visible when text entered

**Priority**: P2 (Nice to have for MVP)

---

## Epic 5: Experiment Tracking

### Story 5.1: Mark Brew as Experiment
**As a** coffee enthusiast
**I want to** tag brews as experiments
**So that** I can track systematic testing of variables

**Acceptance Criteria**:
- [ ] "Experiment" toggle on brew form
- [ ] When enabled, can enter Experiment Name and Variables being tested
- [ ] Experiment brews have visual indicator in list
- [ ] Can filter to show only experiments
- [ ] Experiment data saved with brew

**Priority**: P1 (Important for MVP)

---

### Story 5.2: View Related Experiments
**As a** coffee enthusiast
**I want to** see all brews from the same experiment together
**So that** I can compare results

**Acceptance Criteria**:
- [ ] Experiments page groups brews by experiment name
- [ ] Shows all brews in each experiment side-by-side
- [ ] Can compare parameters and ratings
- [ ] Can add new brew to existing experiment

**Priority**: P2 (Nice to have for MVP)

---

## Epic 6: Image Upload

### Story 6.1: Add Photos to Brew Log
**As a** coffee enthusiast
**I want to** attach photos of my brew and grind
**So that** I have visual reference for future comparison

**Acceptance Criteria**:
- [ ] "Add Photo" button on brew detail/edit page
- [ ] Can select image from camera or photo library (mobile)
- [ ] Can select image type: Brew Photo or Grind Photo
- [ ] Image uploads to storage
- [ ] Thumbnail appears in brew detail view
- [ ] Can tap thumbnail to view full size
- [ ] Can delete uploaded image
- [ ] Multiple images per brew supported
- [ ] Max file size: 5MB
- [ ] Accepted formats: JPG, PNG, WebP

**Priority**: P2 (Nice to have for MVP)

---

## Non-Functional Requirements

### Performance
**As a** user
**I want** the app to load and respond quickly
**So that** I don't waste time during my morning routine

**Acceptance Criteria**:
- [ ] Initial page load <2 seconds on 4G mobile connection
- [ ] Form submissions complete <1 second
- [ ] Navigation between pages feels instant (<300ms)
- [ ] Image uploads show progress indicator
- [ ] App works on iOS Safari and Chrome Android

---

### Mobile Experience
**As a** mobile user
**I want** the app to be optimized for touch
**So that** it's easy to use on my phone

**Acceptance Criteria**:
- [ ] All interactive elements min 44x44px (Apple guideline)
- [ ] Forms use appropriate input types (number, date, etc.)
- [ ] No horizontal scrolling required
- [ ] Text is readable without zooming (min 16px)
- [ ] Viewport meta tag prevents zoom issues
- [ ] Works in portrait and landscape (prefer portrait optimization)

---

### Reliability
**As a** user
**I want** my data to be saved reliably
**So that** I don't lose brew logs

**Acceptance Criteria**:
- [ ] All form submissions show loading state
- [ ] Success/error feedback after save
- [ ] Network errors show helpful message
- [ ] Failed saves can be retried
- [ ] No data loss on page refresh
- [ ] Database constraints prevent invalid data

---

## MVP Scope Summary

**Must Have (P0)** - Cannot ship without:
- Story 1.1: Start Quick Brew Log
- Story 1.2: Complete Draft with Ratings
- Story 2.1: Add New Beans
- Story 3.1: Create Template
- Story 3.3: Select Template When Starting Brew
- Story 4.1: View Brew History

**Should Have (P1)** - Important for good UX:
- Story 1.3: Edit Existing Brew
- Story 2.2: View and Archive Beans
- Story 4.2: Filter Brews
- Story 5.1: Mark Brew as Experiment

**Nice to Have (P2)** - Can be added post-MVP:
- Story 3.2: Create Template from Brew
- Story 4.3: Search Brews
- Story 5.2: View Related Experiments
- Story 6.1: Add Photos to Brew Log

## Definition of Done

A story is "done" when:
1. All acceptance criteria are met
2. Code is committed to repository
3. Feature is deployed to production (Vercel)
4. Manual testing completed on iOS Safari and Chrome Android
5. No critical bugs discovered
6. User can complete workflow end-to-end
