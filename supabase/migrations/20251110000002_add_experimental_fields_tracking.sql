-- Add experimental fields tracking table
-- Tracks which specific brew parameters are being experimented with for each experimental brew

-- ============================================================================
-- CREATE EXPERIMENTAL FIELDS TABLE
-- ============================================================================
CREATE TABLE experimental_fields (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brew_id UUID NOT NULL REFERENCES brews(id) ON DELETE CASCADE,
  field_name TEXT NOT NULL CHECK (field_name IN (
    'grind_setting',
    'coffee_weight_grams',
    'water_weight_grams',
    'water_temp_fahrenheit',
    'bloom_time_seconds',
    'total_brew_time_seconds'
  )),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for finding experimental fields by brew
CREATE INDEX idx_experimental_fields_brew_id ON experimental_fields(brew_id);

-- Unique constraint to prevent duplicate field entries for same brew
CREATE UNIQUE INDEX idx_experimental_fields_brew_field ON experimental_fields(brew_id, field_name);

COMMENT ON TABLE experimental_fields IS 'Tracks which specific brew parameters are being experimented with for each experimental brew';
COMMENT ON COLUMN experimental_fields.field_name IS 'Name of the brew parameter being experimented with (allows grouping experiments by specific variables)';
