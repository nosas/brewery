-- Brewery App Initial Schema
-- Creates tables for beans, templates, brews, and brew images

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- BEANS TABLE
-- ============================================================================
CREATE TABLE beans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  origin TEXT,
  roast_level TEXT CHECK (roast_level IN ('light', 'medium', 'dark')),
  roaster TEXT,
  roast_date DATE,
  purchase_date DATE,
  blend_composition TEXT,
  notes TEXT,
  is_archived BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for filtering archived beans
CREATE INDEX idx_beans_is_archived ON beans(is_archived);

-- ============================================================================
-- TEMPLATES TABLE
-- ============================================================================
CREATE TABLE templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  bean_id UUID REFERENCES beans(id) ON DELETE SET NULL,
  grind_setting TEXT,
  coffee_weight_grams DECIMAL(5,1),
  water_weight_grams DECIMAL(6,1),
  bloom_time_seconds INTEGER,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for bean association
CREATE INDEX idx_templates_bean_id ON templates(bean_id);

-- ============================================================================
-- BREWS TABLE
-- ============================================================================
CREATE TABLE brews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bean_id UUID NOT NULL REFERENCES beans(id) ON DELETE RESTRICT,
  template_id UUID REFERENCES templates(id) ON DELETE SET NULL,
  brew_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_draft BOOLEAN DEFAULT true,
  grind_setting TEXT NOT NULL,
  coffee_weight_grams DECIMAL(5,1) NOT NULL,
  water_weight_grams DECIMAL(6,1) NOT NULL,
  total_brew_time_seconds INTEGER,
  bloom_time_seconds INTEGER,
  rating_sweetness INTEGER CHECK (rating_sweetness BETWEEN 1 AND 5),
  rating_acidity INTEGER CHECK (rating_acidity BETWEEN 1 AND 5),
  rating_body INTEGER CHECK (rating_body BETWEEN 1 AND 5),
  rating_aftertaste INTEGER CHECK (rating_aftertaste BETWEEN 1 AND 5),
  notes TEXT,
  is_experiment BOOLEAN DEFAULT false,
  experiment_name TEXT,
  experiment_variables TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for common queries
CREATE INDEX idx_brews_brew_date ON brews(brew_date DESC);
CREATE INDEX idx_brews_bean_id ON brews(bean_id);
CREATE INDEX idx_brews_is_draft ON brews(is_draft);
CREATE INDEX idx_brews_template_id ON brews(template_id);
CREATE INDEX idx_brews_is_experiment ON brews(is_experiment);

-- ============================================================================
-- BREW_IMAGES TABLE
-- ============================================================================
CREATE TABLE brew_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brew_id UUID NOT NULL REFERENCES brews(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  image_type TEXT CHECK (image_type IN ('brew_photo', 'grind_photo')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for finding images by brew
CREATE INDEX idx_brew_images_brew_id ON brew_images(brew_id);

-- ============================================================================
-- STORAGE BUCKET FOR IMAGES
-- ============================================================================
-- Create storage bucket for brew images
INSERT INTO storage.buckets (id, name, public)
VALUES ('brew_images', 'brew_images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies (public read and upload for MVP - no auth required)
CREATE POLICY "Public read access"
ON storage.objects FOR SELECT
USING (bucket_id = 'brew_images');

CREATE POLICY "Public upload access"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'brew_images');

CREATE POLICY "Public delete access"
ON storage.objects FOR DELETE
USING (bucket_id = 'brew_images');

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for templates updated_at
CREATE TRIGGER update_templates_updated_at
BEFORE UPDATE ON templates
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Trigger for brews updated_at
CREATE TRIGGER update_brews_updated_at
BEFORE UPDATE ON brews
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- COMMENTS (Documentation)
-- ============================================================================

COMMENT ON TABLE beans IS 'Coffee bean inventory with origin and roast information';
COMMENT ON TABLE templates IS 'Reusable brew parameter templates for quick logging';
COMMENT ON TABLE brews IS 'Individual brew logs with parameters and ratings';
COMMENT ON TABLE brew_images IS 'Photos attached to brew logs';

COMMENT ON COLUMN brews.is_draft IS 'True for quick logs without ratings, false when completed';
COMMENT ON COLUMN brews.is_experiment IS 'True for brews that are part of systematic experiments';
COMMENT ON COLUMN beans.is_archived IS 'Soft delete - archived beans hidden from selectors';
