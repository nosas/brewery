-- Add water temperature field to brews and templates
-- Adds water_temp_fahrenheit for tracking brew water temperature

-- ============================================================================
-- ADD TEMPERATURE TO BREWS TABLE
-- ============================================================================
ALTER TABLE brews
ADD COLUMN water_temp_fahrenheit DECIMAL(4,1) CHECK (water_temp_fahrenheit BETWEEN 140 AND 212);

COMMENT ON COLUMN brews.water_temp_fahrenheit IS 'Water temperature in Fahrenheit (typically 185-205°F for pourover)';

-- ============================================================================
-- ADD TEMPERATURE TO TEMPLATES TABLE
-- ============================================================================
ALTER TABLE templates
ADD COLUMN water_temp_fahrenheit DECIMAL(4,1) CHECK (water_temp_fahrenheit BETWEEN 140 AND 212);

COMMENT ON COLUMN templates.water_temp_fahrenheit IS 'Water temperature in Fahrenheit for template';
