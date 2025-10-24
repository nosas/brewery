-- ============================================================================
-- SEED DATA - LOCAL DEVELOPMENT ONLY
-- ============================================================================
--
-- IMPORTANT: This file is ONLY run during local development with `npx supabase db reset`
-- It is NEVER run in production deployments
--
-- Production deployment methods (safe):
-- - Supabase Dashboard SQL Editor (manual migration execution)
-- - `npx supabase db push` (pushes migrations only, NOT seed.sql)
-- - Supabase CLI linked project deployment
--
-- This file provides sample data for:
-- - Testing the application locally
-- - Demonstrating features to other developers
-- - Validating analytics with realistic data
--
-- ============================================================================

-- ============================================================================
-- SAMPLE BEANS
-- ============================================================================
INSERT INTO beans (name, origin, roast_level, roaster, notes) VALUES
  ('Ethiopia Yirgacheffe', 'Ethiopia', 'light', 'Local Roasters', 'Fruity, floral notes with bright acidity'),
  ('Colombia Supremo', 'Colombia', 'medium', 'Blue Bottle', 'Balanced, nutty, chocolate notes'),
  ('Sumatra Mandheling', 'Indonesia', 'dark', 'Stumptown', 'Earthy, full-bodied, low acidity'),
  ('Kenya AA', 'Kenya', 'medium', 'Counter Culture', 'Wine-like, complex, citrus notes'),
  ('Guatemala Antigua', 'Guatemala', 'medium', 'Local Roasters', 'Smooth, cocoa, slight spice');

-- ============================================================================
-- SAMPLE TEMPLATES
-- ============================================================================
INSERT INTO templates (name, grind_setting, coffee_weight_grams, water_weight_grams, bloom_time_seconds, notes)
VALUES
  ('Morning V60 Standard', '15', 20.0, 320.0, 30, 'Standard 1:16 ratio for everyday brewing'),
  ('Light Roast V60', '14', 20.0, 300.0, 40, 'Slightly finer grind and longer bloom for light roasts'),
  ('Strong Morning Cup', '16', 22.0, 320.0, 30, 'Higher dose for stronger coffee');

-- Update first template to reference Ethiopia bean
UPDATE templates
SET bean_id = (SELECT id FROM beans WHERE name = 'Ethiopia Yirgacheffe' LIMIT 1)
WHERE name = 'Morning V60 Standard';

-- ============================================================================
-- SAMPLE BREWS
-- ============================================================================

-- Get bean IDs for reference
DO $$
DECLARE
  ethiopia_id UUID;
  colombia_id UUID;
  sumatra_id UUID;
  morning_template_id UUID;
BEGIN
  -- Get bean IDs
  SELECT id INTO ethiopia_id FROM beans WHERE name = 'Ethiopia Yirgacheffe' LIMIT 1;
  SELECT id INTO colombia_id FROM beans WHERE name = 'Colombia Supremo' LIMIT 1;
  SELECT id INTO sumatra_id FROM beans WHERE name = 'Sumatra Mandheling' LIMIT 1;
  SELECT id INTO morning_template_id FROM templates WHERE name = 'Morning V60 Standard' LIMIT 1;

  -- Completed brew with Ethiopia (great ratings)
  INSERT INTO brews (
    bean_id, template_id, brew_date, is_draft,
    grind_setting, coffee_weight_grams, water_weight_grams,
    total_brew_time_seconds, bloom_time_seconds,
    rating_sweetness, rating_acidity, rating_body, rating_aftertaste,
    notes
  ) VALUES (
    ethiopia_id, morning_template_id, NOW() - INTERVAL '2 days', false,
    '15', 20.0, 320.0,
    180, 30,
    5, 4, 3, 5,
    'Excellent cup! Bright and fruity. Will repeat this recipe.'
  );

  -- Completed brew with Colombia (good ratings)
  INSERT INTO brews (
    bean_id, template_id, brew_date, is_draft,
    grind_setting, coffee_weight_grams, water_weight_grams,
    total_brew_time_seconds, bloom_time_seconds,
    rating_sweetness, rating_acidity, rating_body, rating_aftertaste,
    notes
  ) VALUES (
    colombia_id, NULL, NOW() - INTERVAL '1 day', false,
    '16', 20.0, 320.0,
    190, 35,
    4, 3, 4, 4,
    'Nice balanced cup. Maybe try finer grind next time.'
  );

  -- Draft brew with Sumatra (no ratings yet)
  INSERT INTO brews (
    bean_id, template_id, brew_date, is_draft,
    grind_setting, coffee_weight_grams, water_weight_grams,
    total_brew_time_seconds
  ) VALUES (
    sumatra_id, NULL, NOW(), true,
    '17', 21.0, 336.0,
    200
  );

  -- Experiment brews (testing grind size)
  INSERT INTO brews (
    bean_id, template_id, brew_date, is_draft,
    grind_setting, coffee_weight_grams, water_weight_grams,
    total_brew_time_seconds, bloom_time_seconds,
    rating_sweetness, rating_acidity, rating_body, rating_aftertaste,
    notes, is_experiment, experiment_name, experiment_variables
  ) VALUES
  (
    ethiopia_id, morning_template_id, NOW() - INTERVAL '5 days', false,
    '13', 20.0, 320.0,
    170, 30,
    3, 5, 3, 3,
    'Too fine - slight bitterness and over-extracted',
    true, 'Grind Size Test', 'Testing grind settings 13, 15, 17'
  ),
  (
    ethiopia_id, morning_template_id, NOW() - INTERVAL '4 days', false,
    '15', 20.0, 320.0,
    180, 30,
    5, 4, 3, 5,
    'Perfect! Sweet and balanced',
    true, 'Grind Size Test', 'Testing grind settings 13, 15, 17'
  ),
  (
    ethiopia_id, morning_template_id, NOW() - INTERVAL '3 days', false,
    '17', 20.0, 320.0,
    195, 30,
    4, 3, 2, 3,
    'Too coarse - a bit weak and under-extracted',
    true, 'Grind Size Test', 'Testing grind settings 13, 15, 17'
  );
END $$;

-- ============================================================================
-- CONFIRMATION
-- ============================================================================
DO $$
DECLARE
  bean_count INT;
  template_count INT;
  brew_count INT;
BEGIN
  SELECT COUNT(*) INTO bean_count FROM beans;
  SELECT COUNT(*) INTO template_count FROM templates;
  SELECT COUNT(*) INTO brew_count FROM brews;

  RAISE NOTICE 'Seed data loaded successfully:';
  RAISE NOTICE '  - % beans', bean_count;
  RAISE NOTICE '  - % templates', template_count;
  RAISE NOTICE '  - % brews (% drafts, % completed)',
    brew_count,
    (SELECT COUNT(*) FROM brews WHERE is_draft = true),
    (SELECT COUNT(*) FROM brews WHERE is_draft = false);
END $$;
