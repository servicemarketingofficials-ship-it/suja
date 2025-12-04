/*
  # Add Settings, Media Library, and Social Links Tables

  1. New Tables
    - `settings`
      - `key` (text, primary key) - Setting identifier
      - `value` (text) - Setting value (JSON for complex values)
      - `type` (text) - Data type (string, number, boolean, json)
      - `category` (text) - Category (seo, business, appearance, notifications)
      - `label` (text) - Human-readable label
      - `description` (text) - Setting description
      - `updated_at` (timestamptz)
      - `updated_by` (uuid) - User who updated

    - `media`
      - `id` (uuid, primary key)
      - `filename` (text) - Original filename
      - `url` (text) - Storage URL
      - `type` (text) - Image type (product, gallery, logo, og_image)
      - `size` (integer) - File size in bytes
      - `width` (integer) - Image width
      - `height` (integer) - Image height
      - `uploaded_by` (uuid) - User who uploaded
      - `created_at` (timestamptz)

    - `social_links`
      - `id` (uuid, primary key)
      - `platform` (text) - Platform name (facebook, instagram, twitter, tiktok, whatsapp)
      - `url` (text) - Profile URL
      - `is_active` (boolean) - Whether to display on site
      - `display_order` (integer) - Sort order
      - `updated_at` (timestamptz)

    - `delivery_photos`
      - `id` (uuid, primary key)
      - `order_id` (uuid) - Reference to orders
      - `courier_id` (uuid) - Reference to couriers
      - `photo_url` (text) - Photo URL
      - `notes` (text) - Optional notes
      - `uploaded_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated admin users
*/

-- Settings table
CREATE TABLE IF NOT EXISTS settings (
  key text PRIMARY KEY,
  value text NOT NULL,
  type text DEFAULT 'string',
  category text DEFAULT 'general',
  label text,
  description text,
  updated_at timestamptz DEFAULT now(),
  updated_by uuid REFERENCES users(id)
);

ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view settings"
  ON settings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'ADMIN'
    )
  );

CREATE POLICY "Admins can insert settings"
  ON settings FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'ADMIN'
    )
  );

CREATE POLICY "Admins can update settings"
  ON settings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'ADMIN'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'ADMIN'
    )
  );

-- Media library table
CREATE TABLE IF NOT EXISTS media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  filename text NOT NULL,
  url text NOT NULL,
  type text DEFAULT 'gallery',
  size integer,
  width integer,
  height integer,
  uploaded_by uuid REFERENCES users(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE media ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view media"
  ON media FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can upload media"
  ON media FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = uploaded_by);

CREATE POLICY "Admins can delete media"
  ON media FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'ADMIN'
    )
  );

-- Social links table
CREATE TABLE IF NOT EXISTS social_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  platform text NOT NULL UNIQUE,
  url text NOT NULL,
  is_active boolean DEFAULT true,
  display_order integer DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE social_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active social links"
  ON social_links FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can manage social links"
  ON social_links FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'ADMIN'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'ADMIN'
    )
  );

-- Delivery photos table
CREATE TABLE IF NOT EXISTS delivery_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  courier_id uuid REFERENCES couriers(id) ON DELETE CASCADE,
  photo_url text NOT NULL,
  notes text,
  uploaded_at timestamptz DEFAULT now()
);

ALTER TABLE delivery_photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Couriers can upload their delivery photos"
  ON delivery_photos FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM couriers
      WHERE couriers.id = courier_id
      AND couriers.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins and couriers can view delivery photos"
  ON delivery_photos FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND (users.role = 'ADMIN' OR users.role = 'LIVREUR')
    )
  );

-- Insert default settings
INSERT INTO settings (key, value, type, category, label, description) VALUES
  ('site_title', 'Suja Restaurant', 'string', 'seo', 'Site Title', 'Website title for SEO'),
  ('site_description', 'Authentic Moroccan cuisine in the heart of the city', 'string', 'seo', 'Meta Description', 'Site description for search engines'),
  ('site_keywords', 'restaurant, moroccan food, tagine, couscous', 'string', 'seo', 'Keywords', 'SEO keywords'),
  ('business_name', 'Suja Restaurant', 'string', 'business', 'Business Name', 'Official business name'),
  ('business_address', '123 Main Street, City', 'string', 'business', 'Address', 'Business address'),
  ('business_phone', '+212 6 12 34 56 78', 'string', 'business', 'Phone', 'Contact phone number'),
  ('business_email', 'contact@suja.com', 'string', 'business', 'Email', 'Contact email'),
  ('delivery_fee', '15', 'number', 'business', 'Delivery Fee', 'Delivery fee in MAD'),
  ('minimum_order', '50', 'number', 'business', 'Minimum Order', 'Minimum order amount in MAD'),
  ('primary_color', '#f97316', 'string', 'appearance', 'Primary Color', 'Brand primary color'),
  ('enable_notifications', 'true', 'boolean', 'notifications', 'Enable Notifications', 'Enable order notifications')
ON CONFLICT (key) DO NOTHING;

-- Insert default social links
INSERT INTO social_links (platform, url, is_active, display_order) VALUES
  ('facebook', 'https://facebook.com/suja', false, 1),
  ('instagram', 'https://instagram.com/suja', false, 2),
  ('twitter', 'https://twitter.com/suja', false, 3),
  ('tiktok', 'https://tiktok.com/@suja', false, 4),
  ('whatsapp', 'https://wa.me/212612345678', false, 5)
ON CONFLICT (platform) DO NOTHING;
