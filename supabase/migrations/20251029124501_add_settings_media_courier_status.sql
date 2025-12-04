/*
  # Add Settings, Media Gallery, and Courier Status

  1. New Tables
    - `settings`
      - `id` (uuid, primary key)
      - `key` (text, unique) - Setting category: 'seo', 'social', 'analytics', 'business', 'hours', 'whatsapp'
      - `value` (jsonb) - JSON data for the setting
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `media`
      - `id` (uuid, primary key)
      - `filename` (text) - Original filename
      - `url` (text) - File URL
      - `mime_type` (text) - MIME type
      - `size` (int) - File size in bytes
      - `width` (int) - Image width (nullable)
      - `height` (int) - Image height (nullable)
      - `uploaded_by_user_id` (uuid) - User who uploaded
      - `created_at` (timestamptz)

  2. Modifications
    - Add `courier_status` column to couriers table
      - Values: 'AVAILABLE', 'BUSY', 'OFFLINE'
    - Add `full_name` column to couriers table for display

  3. Security
    - Enable RLS on settings and media tables
    - Only authenticated users can modify settings
    - Everyone can view settings (for public pages)
    - Authenticated users can upload and manage media
*/

-- Create settings table
CREATE TABLE IF NOT EXISTS settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_settings_key ON settings(key);

-- Create media table
CREATE TABLE IF NOT EXISTS media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  filename text NOT NULL,
  url text NOT NULL,
  mime_type text NOT NULL,
  size int NOT NULL,
  width int,
  height int,
  uploaded_by_user_id uuid REFERENCES users(id),
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_media_created ON media(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_media_uploaded_by ON media(uploaded_by_user_id);

-- Add courier_status and full_name to couriers
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'couriers' AND column_name = 'courier_status'
  ) THEN
    ALTER TABLE couriers ADD COLUMN courier_status text DEFAULT 'AVAILABLE';
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'couriers' AND column_name = 'full_name'
  ) THEN
    ALTER TABLE couriers ADD COLUMN full_name text;
  END IF;
END $$;

-- Add courier status constraint
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.constraint_column_usage 
    WHERE constraint_name = 'couriers_status_check'
  ) THEN
    ALTER TABLE couriers ADD CONSTRAINT couriers_status_check
      CHECK (courier_status IN ('AVAILABLE', 'BUSY', 'OFFLINE'));
  END IF;
END $$;

-- Enable RLS
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE media ENABLE ROW LEVEL SECURITY;

-- Settings policies
CREATE POLICY "Settings are viewable by everyone"
  ON settings FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can manage settings"
  ON settings FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Media policies
CREATE POLICY "Media are viewable by everyone"
  ON media FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can upload media"
  ON media FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update their media"
  ON media FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete media"
  ON media FOR DELETE
  TO authenticated
  USING (true);

-- Insert default settings
INSERT INTO settings (key, value) 
VALUES 
  ('business', '{"name": "Suja Tangier", "address": "", "phone": "", "email": "", "cuisines": ["Surinamese", "Javanese"]}'::jsonb),
  ('hours', '{"default": "10:00-19:00", "days": {}}'::jsonb),
  ('social', '{"facebook": "", "instagram": "", "tiktok": "", "google_maps": "", "youtube": ""}'::jsonb),
  ('whatsapp', '{"sendCustomerOnStart": true, "sendCustomerOnOutForDelivery": false, "templates": {}}'::jsonb),
  ('seo', '{"fr": {}, "en": {}, "nl": {}, "ar": {}}'::jsonb),
  ('analytics', '{"ga4": "", "gtm": "", "meta_pixel": "", "enabled": false}'::jsonb)
ON CONFLICT (key) DO NOTHING;
