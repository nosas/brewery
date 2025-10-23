-- Add blend_details field to brews table for experimental blend tracking
-- This allows logging specific bean weights for one-off blends
-- Example: "10g Ethiopia Yirgacheffe + 8g Colombia Supremo"

ALTER TABLE brews
ADD COLUMN blend_details TEXT;

COMMENT ON COLUMN brews.blend_details IS 'Optional: Specific blend composition for this brew (e.g., "10g Bean A + 8g Bean B"). Use for experimental blends. For regular blends, create a bean with blend_composition instead.';
