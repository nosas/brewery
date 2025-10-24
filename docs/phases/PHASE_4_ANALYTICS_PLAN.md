# Phase 4: Analytics Implementation Plan

## Overview

Analytics phase provides data-driven insights to optimize coffee brewing. Based on user needs: 3-4x monthly analysis sessions to identify optimal parameters per bean and template combination.

## Design Philosophy

**Actionable Over Comprehensive**
- Focus on insights that change behavior
- Every chart must answer a specific question
- Avoid analytics for analytics' sake

**Simple Over Complex**
- Tables and simple charts preferred over fancy visualizations
- No machine learning unless dataset is large (50+ brews)
- CSV export for custom analysis trumps building every chart

## Core Analytics Features

### 1. Bean × Template Performance Matrix

**Purpose**: Identify which bean/template combinations work best

**Implementation**:
```
Table with sortable columns:
Bean          | 4:6 Method     | James Hoffman  | No Template
            |  Avg  | Count  |  Avg  | Count |  Avg | Count
------------|----------------|----------------|---------------
Ethiopia    | 4.5   | 12    | 4.2   | 8     | 3.8  | 3
Colombia    | 4.1   | 6     | 4.3   | 9     | 4.0  | 2
Sumatra     | 3.9   | 4     | 4.0   | 5     | -    | 0
```

**Data:**
- Server-side aggregation (SQL GROUP BY)
- Calculate: AVG(ratings), COUNT(brews) per bean+template combo
- Sortable by any column (client-side)
- Click cell to filter to those brews

**Insights:**
- "Ethiopia + 4:6 Method = 4.5 stars (best combo)"
- "Need more data for Sumatra"
- Purchase decisions (buy more Ethiopia!)

---

### 2. Template Performance Summary

**Purpose**: Compare template success rates and identify best practices

**Implementation**:
```
Table:
Template         | Brews | Avg Rating | Best Bean    | Avg Grind
-----------------|-------|------------|--------------|----------
4:6 Method       | 22    | 4.3        | Ethiopia     | 14.5
James Hoffman    | 18    | 4.1        | Colombia     | 15.2
Morning Standard | 12    | 4.0        | Ethiopia     | 15.0
```

**Data:**
- GROUP BY template_id
- Calculate: COUNT, AVG(rating), MODE(bean), AVG(grind)
- Sort by avg rating or brew count

**Insights:**
- "4:6 Method has highest success rate"
- "Different templates need different grinds"
- Which template to use for new beans

---

### 3. Bean Performance Summary

**Purpose**: Identify favorite beans and purchasing priorities

**Implementation**:
```
Table (sortable):
Bean             | Brews | Avg Rating | Best Template | Success Rate
-----------------|-------|------------|---------------|-------------
Ethiopia Yirg    | 23    | 4.4        | 4:6 Method    | 78% (4+)
Colombia Supremo | 17    | 4.2        | James Hoffman | 71%
Kenya AA         | 8     | 4.0        | 4:6 Method    | 63%
Sumatra          | 9     | 3.7        | Morning Std   | 44%
```

**Data:**
- GROUP BY bean_id
- Success rate: % of brews rated 4+ stars
- Best template: template with highest avg rating for this bean

**Insights:**
- "Buy more Ethiopia (highest rated)"
- "Sumatra needs work or avoid"
- "Try Kenya with 4:6 method"

---

### 4. Rating Trends Over Time

**Purpose**: Track improvement in brewing technique

**Implementation**:
- Line chart: Weekly average rating (x=week, y=rating)
- Trend line showing improvement
- Annotations for significant changes

**Data:**
- GROUP BY week (DATE_TRUNC)
- Calculate weekly averages
- Client-side chart rendering

**Insights:**
- "Getting better! +0.3 stars/month"
- "Rating dropped after changing grinder"
- Motivational feedback

---

### 5. Summary Statistics Cards

**Purpose**: Quick dashboard overview

**Implementation**:
```
┌──────────────┬──────────────┬──────────────┬──────────────┐
│ Total Brews  │ Avg Rating   │ Best Bean    │ Best Template│
│     47       │   4.2 / 5    │ Ethiopia     │ 4:6 Method   │
│              │   ★★★★☆      │   (4.4 avg)  │   (4.3 avg)  │
└──────────────┴──────────────┴──────────────┴──────────────┘

┌──────────────┬──────────────┬──────────────┬──────────────┐
│ Success Rate │ Experiments  │ Avg Grind    │ Avg Ratio    │
│    74%       │      6       │    15.1      │   1:16.2     │
│   (4+ stars) │              │              │              │
└──────────────┴──────────────┴──────────────┴──────────────┘
```

**Data:**
- Simple aggregations across all brews
- MODE() for most common values
- Percentage calculations

---

### 6. CSV Export

**Purpose**: Enable external analysis (Excel, Python, R, etc.)

**Implementation**:
- "Export to CSV" button
- Generates CSV with all brew data
- Includes calculated fields (avg rating, ratio)
- Downloads immediately

**CSV Columns**:
```
brew_date, bean_name, template_name, grind_setting,
coffee_grams, water_grams, ratio, bloom_time, total_time,
rating_sweetness, rating_acidity, rating_body, rating_aftertaste,
avg_rating, notes, blend_details, is_experiment, experiment_name
```

---

## What's NOT Included (Intentionally)

### Grind Size Optimizer (Removed)
**Why:** You said not needed. Also:
- Small sample size per bean
- Grind settings are subjective (different grinders)
- Better to just look at bean performance table

### Brew Ratio Analysis
**Why:** Ratio is derivative of template choice. Template performance table covers this.

### Taste Profile Radar Charts
**Why:** Interesting but not actionable. Doesn't change what you do tomorrow.

### Bloom Time / Water Temp Analysis
**Why:** Not tracked consistently, small impact on results.

### ML Predictions / Recommendations
**Why:** Need 100+ brews minimum. Premature optimization.

---

## Technical Implementation

### Tech Stack

**Chart Library: Chart.js**
- Chosen because: Maintainable, versatile (as requested)
- 30KB gzipped
- Well-documented
- Works great with Svelte
- Supports all needed chart types

**Alternative considered:**
- Custom SVG: Too much work for complex charts
- Recharts: React-specific, awkward in Svelte
- D3: Overkill, large bundle size

### Page Structure

```
src/routes/analytics/
├── +page.svelte           # Main analytics dashboard
├── +page.server.ts        # Data aggregation logic
└── components/
    ├── BeanTemplateMatrix.svelte
    ├── TemplatePerformance.svelte
    ├── BeanPerformance.svelte
    ├── RatingTrend.svelte
    └── SummaryCards.svelte
```

### Data Flow

```
1. User visits /analytics
2. Server loads all brews (or filtered subset)
3. Server calculates aggregations:
   - Bean stats (GROUP BY bean_id)
   - Template stats (GROUP BY template_id)
   - Bean×Template matrix (GROUP BY bean_id, template_id)
   - Time series (GROUP BY week)
4. Send aggregated data to client (not raw brews!)
5. Client renders charts and tables
6. Interactive filters update charts (client-side)
```

### Server-Side Aggregations

**Pseudo-SQL for Bean×Template Matrix:**
```sql
SELECT
  beans.name as bean_name,
  templates.name as template_name,
  COUNT(*) as brew_count,
  AVG((rating_sweetness + rating_acidity + rating_body + rating_aftertaste) / 4.0) as avg_rating,
  AVG(CAST(grind_setting AS NUMERIC)) as avg_grind
FROM brews
JOIN beans ON brews.bean_id = beans.id
LEFT JOIN templates ON brews.template_id = templates.id
WHERE brews.is_draft = false
  AND rating_sweetness IS NOT NULL
GROUP BY beans.name, templates.name
ORDER BY avg_rating DESC
```

Similar queries for other aggregations.

---

## User Workflows

### Workflow 1: Find Best Bean for Morning Template

1. Go to /analytics
2. Look at Bean×Template Matrix
3. Find "Morning V60" column
4. See Ethiopia has 4.5 avg, Colombia has 4.1 avg
5. Decision: Buy more Ethiopia beans

### Workflow 2: Optimize New Bean

1. Buy new bean (Kenya AA)
2. Brew with different templates (3-4 brews each)
3. Check Bean×Template Matrix
4. See "Kenya AA + James Hoffman = 4.6 stars"
5. Use that combo going forward

### Workflow 3: Monthly Review

1. Go to /analytics
2. Check Rating Trends chart
3. See improvement from 3.8 to 4.2 avg over 2 months
4. Check Template Performance
5. Identify which template to practice more
6. Export CSV for detailed Excel analysis

### Workflow 4: Compare Beans for Purchase

1. Check Bean Performance table
2. Sort by "Avg Rating" descending
3. See top 3 beans
4. Buy more of those origins
5. Archive low-rated beans

---

## CSV Export Format

**Filename:** `brewery-export-YYYY-MM-DD.csv`

**Columns:**
```csv
id,brew_date,bean_name,bean_origin,bean_roast_level,template_name,
grind_setting,coffee_grams,water_grams,brew_ratio,
bloom_time_sec,total_time_sec,
rating_sweetness,rating_acidity,rating_body,rating_aftertaste,avg_rating,
notes,blend_details,is_experiment,experiment_name,is_draft
```

**Use Cases:**
- Pivot tables in Excel
- Statistical analysis in R/Python
- Share with friends comparing beans
- Backup of all data

---

## Mobile Optimization

**Charts:**
- Responsive sizing
- Horizontal scroll for wide tables
- Simplified on mobile (fewer data points)
- Touch-friendly legends and tooltips

**Tables:**
- Sticky headers when scrolling
- Horizontal scroll when needed
- Tap to sort
- Condensed columns on mobile

---

## Implementation Checklist

### Phase 4.1: Core Analytics (1-2 days)

- [ ] Install Chart.js dependency
- [ ] Create /analytics route
- [ ] Build summary stats aggregation (server)
- [ ] Create SummaryCards component
- [ ] Build Bean×Template matrix aggregation
- [ ] Create BeanTemplateMatrix component (table)
- [ ] Build Template performance aggregation
- [ ] Create TemplatePerformance component (table)
- [ ] Build Bean performance aggregation
- [ ] Create BeanPerformance component (table)
- [ ] Add "Analytics" link to navigation
- [ ] Test with sample data
- [ ] Mobile responsive testing

### Phase 4.2: Rating Trends (0.5 days)

- [ ] Build time-series aggregation (weekly averages)
- [ ] Create RatingTrend component (Chart.js line chart)
- [ ] Add trend line calculation
- [ ] Add to analytics page

### Phase 4.3: CSV Export (0.5 days)

- [ ] Create export server action
- [ ] Generate CSV from all brews
- [ ] Add "Export to CSV" button
- [ ] Test download functionality

### Total Estimate: 2-3 days

---

## Success Metrics

**Phase 4 is successful if:**
- [ ] User can identify best bean/template combo in <30 seconds
- [ ] User can see rating improvement trend
- [ ] User can export all data to CSV
- [ ] Analytics load in <3 seconds
- [ ] All tables sortable and readable on mobile
- [ ] User actually uses analytics 3-4x/month (validate later!)

---

## Deferred to Post-Phase 4

- Taste profile analysis (which attributes matter most)
- Brew ratio scatter plots (covered by template analysis)
- Experiment comparison view (manual filtering sufficient)
- Advanced statistics (correlation matrices, etc.)
- Real-time recommendations
- Sharing/social features

---

## Next Steps

1. Review this plan
2. Confirm approach and scope
3. Implement Phase 4.1 (core analytics)
4. Test with real data
5. Iterate based on usage

**Ready to implement? This should give you powerful, actionable insights without over-engineering.**
